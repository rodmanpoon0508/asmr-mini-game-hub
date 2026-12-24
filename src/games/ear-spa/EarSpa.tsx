import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { audioEngine } from '../../audio/engine'
import { GameShell } from '../../components/GameShell'
import { useSettings } from '../../context/SettingsContext'
import type { EarTool } from '../../types/game'

type Speck = { x: number; y: number; r: number; gone: boolean }
type Sparkle = { x: number; y: number; life: number }

const TOOLS: Array<{ id: EarTool; label: string }> = [
  { id: 'swab', label: 'Cotton swab' },
  { id: 'feather', label: 'Soft feather' },
  { id: 'pick', label: 'Ear pick' },
]

export function EarSpa() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { unlockAudio, haptic } = useSettings()
  const [tool, setTool] = useState<EarTool>('swab')
  const toolRef = useRef(tool)
  useEffect(() => {
    toolRef.current = tool
  }, [tool])
  const [clean, setClean] = useState(0)
  const [comfort, setComfort] = useState(40)
  const [sensitivity, setSensitivity] = useState(0.3)
  const specks = useRef<Speck[]>([])
  const sparkles = useRef<Sparkle[]>([])
  const pointer = useRef({ x: 0, y: 0, down: false, lastAngle: 0 })
  const raf = useRef(0)
  const lastSound = useRef(0)
  const done = useRef(false)
  const stroke = useRef(0)

  const seed = () => {
    specks.current = Array.from({ length: 14 }, (_, i) => ({
      x: 0.52 + Math.sin(i * 1.7) * 0.06,
      y: 0.5 + Math.cos(i * 1.3) * 0.07,
      r: 3 + (i % 3),
      gone: false,
    }))
  }

  const reset = () => {
    seed()
    sparkles.current = []
    done.current = false
    stroke.current = 0
    setClean(0)
    setComfort(40)
    setSensitivity(0.3)
    audioEngine.stopAllSustains()
  }

  useEffect(() => {
    seed()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const draw = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#e7f4ef'
      ctx.fillRect(0, 0, w, h)

      const cx = w * 0.46
      const cy = h * 0.5
      const s = Math.min(w, h) * 0.38
      ctx.fillStyle = '#f4cbb8'
      ctx.beginPath()
      ctx.moveTo(cx - s * 0.15, cy - s * 0.95)
      ctx.bezierCurveTo(cx + s * 0.95, cy - s * 0.9, cx + s * 1.05, cy + s * 0.35, cx + s * 0.25, cy + s * 1.05)
      ctx.bezierCurveTo(cx - s * 0.15, cy + s * 1.15, cx - s * 0.35, cy + s * 0.55, cx - s * 0.1, cy + s * 0.2)
      ctx.bezierCurveTo(cx + s * 0.2, cy - s * 0.05, cx + s * 0.05, cy - s * 0.35, cx - s * 0.15, cy - s * 0.95)
      ctx.fill()
      ctx.fillStyle = '#efb8a4'
      ctx.beginPath()
      ctx.moveTo(cx, cy - s * 0.55)
      ctx.bezierCurveTo(cx + s * 0.55, cy - s * 0.45, cx + s * 0.55, cy + s * 0.35, cx + s * 0.05, cy + s * 0.55)
      ctx.bezierCurveTo(cx - s * 0.1, cy + s * 0.2, cx + s * 0.05, cy - s * 0.1, cx, cy - s * 0.55)
      ctx.fill()
      ctx.fillStyle = '#e8a892'
      ctx.beginPath()
      ctx.ellipse(w * 0.52, h * 0.5, Math.min(w * 0.12, 70), Math.min(h * 0.14, 72), 0.15, 0, Math.PI * 2)
      ctx.fill()

      for (const speck of specks.current) {
        if (speck.gone) continue
        ctx.fillStyle = '#d9b48a'
        ctx.beginPath()
        ctx.arc(speck.x * w, speck.y * h, speck.r, 0, Math.PI * 2)
        ctx.fill()
      }

      sparkles.current = sparkles.current.filter((spark) => spark.life > 0)
      for (const spark of sparkles.current) {
        spark.life -= 0.03
        ctx.fillStyle = `rgba(255,255,255,${spark.life})`
        ctx.beginPath()
        ctx.arc(spark.x, spark.y, 3, 0, Math.PI * 2)
        ctx.fill()
      }

      if (pointer.current.down) {
        ctx.strokeStyle = toolRef.current === 'feather' ? '#f4c7c3' : '#fffaf5'
        ctx.lineWidth = toolRef.current === 'pick' ? 3 : 8
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(pointer.current.x, pointer.current.y)
        ctx.lineTo(pointer.current.x + 18, pointer.current.y - 28)
        ctx.stroke()
      }

      raf.current = requestAnimationFrame(draw)
    }
    raf.current = requestAnimationFrame(draw)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf.current)
    }
  }, [])

  const local = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0, w: 1, h: 1 }
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height }
  }

  const onEar = (x: number, y: number, w: number, h: number) => {
    const dx = (x - w * 0.5) / (w * 0.28)
    const dy = (y - h * 0.5) / (h * 0.34)
    return dx * dx + dy * dy < 1
  }

  const refreshMeters = () => {
    const left = specks.current.filter((s) => !s.gone).length
    const nextClean = Math.round((1 - left / Math.max(1, specks.current.length)) * 100)
    setClean(nextClean)
    if (nextClean >= 100 && !done.current) {
      done.current = true
      void audioEngine.play('ear.complete')
      haptic([16, 30, 16])
    }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    canvasRef.current?.setPointerCapture(e.pointerId)
    void unlockAudio()
    const p = local(e)
    pointer.current = { x: p.x, y: p.y, down: true, lastAngle: 0 }
    if (toolRef.current === 'feather') audioEngine.startSustain('ear-feather', 'whisper')
    if (toolRef.current === 'swab') audioEngine.startSustain('ear-swab', 'swab')
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointer.current.down) return
    const p = local(e)
    const dx = p.x - pointer.current.x
    const dy = p.y - pointer.current.y
    const speed = Math.hypot(dx, dy)
    const angle = Math.atan2(dy, dx)
    pointer.current = { x: p.x, y: p.y, down: true, lastAngle: angle }

    if (!onEar(p.x, p.y, p.w, p.h) || speed < 0.4) return

    const slow = speed < 14
    setSensitivity(slow ? 0.18 : Math.min(1, 0.3 + speed / 40))
    setComfort((c) => Math.min(96, Math.max(8, c + (slow ? 0.45 : -0.3))))
    stroke.current += 1

    const now = performance.now()
    const currentTool = toolRef.current

    if (currentTool === 'swab') {
      audioEngine.updateSustain('ear-swab', Math.min(0.1, 0.03 + speed * 0.003))
      for (const speck of specks.current) {
        if (!speck.gone && Math.hypot(speck.x * p.w - p.x, speck.y * p.h - p.y) < 22) speck.gone = true
      }
      refreshMeters()
      if (now - lastSound.current > 140) {
        void audioEngine.play('ear.swab', { velocity: Math.min(1.2, speed / 16) })
        lastSound.current = now
      }
    }

    if (currentTool === 'feather') {
      audioEngine.updateSustain('ear-feather', Math.min(0.08, 0.02 + speed * 0.002))
      sparkles.current.push({ x: p.x, y: p.y, life: 1 })
      setComfort((c) => Math.min(100, c + 0.55))
      if (now - lastSound.current > 180) {
        void audioEngine.play('ear.brush', { velocity: Math.min(1.1, speed / 18) })
        void audioEngine.play('ear.calm', { intensity: 0.4 })
        lastSound.current = now
      }
    }

    if (currentTool === 'pick') {
      let removed = false
      for (const speck of specks.current) {
        if (!speck.gone && Math.hypot(speck.x * p.w - p.x, speck.y * p.h - p.y) < 36) {
          speck.gone = true
          removed = true
          haptic(8)
          void audioEngine.play('ear.pick')
          break
        }
      }
      if (!removed && slow && stroke.current % 2 === 0) {
        const next = specks.current.find((speck) => !speck.gone)
        if (next) {
          next.gone = true
          removed = true
        }
      }
      setComfort((c) => Math.min(100, c + 0.4))
      if (removed) refreshMeters()
    }
  }

  const onPointerUp = () => {
    pointer.current.down = false
    audioEngine.stopSustain('ear-feather')
    audioEngine.stopSustain('ear-swab')
  }

  return (
    <GameShell title="Ear Spa" onReset={reset}>
      <div className="soft-card flex flex-1 flex-col rounded-[28px] p-3">
        <div className="mb-2 grid grid-cols-2 gap-2 text-sm font-bold text-cocoa">
          <div>
            Cleanliness {clean}%
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/80">
              <div className="meter-fill h-full bg-[#9dccb0]" style={{ width: `${clean}%` }} />
            </div>
          </div>
          <div>
            Comfort {Math.round(comfort)}%
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/80">
              <div className="meter-fill h-full bg-[#f4c7c3]" style={{ width: `${comfort}%` }} />
            </div>
          </div>
        </div>
        <p className="mb-2 text-xs font-bold text-cocoa">
          Zone sensitivity: {sensitivity < 0.35 ? 'calm — slow strokes feel best' : 'a bit ticklish — ease up'}
        </p>
        <div className="mb-3 grid grid-cols-3 gap-2">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              className={`rounded-2xl px-2 py-2 text-sm font-extrabold ${tool === t.id ? 'bg-[#cfe8df]' : 'bg-white/80'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <canvas
          ref={canvasRef}
          className="game-stage min-h-[320px] w-full flex-1 rounded-[22px]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        {clean >= 100 && <p className="mt-3 text-center font-display text-xl font-bold">All cozy and clean.</p>}
      </div>
    </GameShell>
  )
}
