import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { audioEngine } from '../../audio/engine'
import { GameShell } from '../../components/GameShell'
import { useSettings } from '../../context/SettingsContext'
import type { HoofStep } from '../../types/game'

type Spark = { x: number; y: number; vx: number; vy: number; life: number }

const STEPS: HoofStep[] = ['brush', 'file', 'shoe', 'hammer']

export function HoofShoe() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { unlockAudio, haptic } = useSettings()
  const [step, setStep] = useState<HoofStep>('brush')
  const [progress, setProgress] = useState(0)
  const [, setNails] = useState(0)
  const [shoeReady, setShoeReady] = useState(false)
  const stepRef = useRef<HoofStep>('brush')
  const nailsRef = useRef(0)
  const dirt = useRef(1)
  const filed = useRef(0)
  const draggingShoe = useRef(false)
  const shoePos = useRef({ x: 0.78, y: 0.28 })
  const sparks = useRef<Spark[]>([])
  const pointer = useRef({ x: 0, y: 0, down: false })
  const beat = useRef(0)
  const raf = useRef(0)
  const lastAudio = useRef(0)

  const setStepSafe = (next: HoofStep) => {
    stepRef.current = next
    setStep(next)
  }

  const reset = () => {
    dirt.current = 1
    filed.current = 0
    draggingShoe.current = false
    shoePos.current = { x: 0.78, y: 0.28 }
    sparks.current = []
    nailsRef.current = 0
    setStepSafe('brush')
    setProgress(0)
    setNails(0)
    setShoeReady(false)
    audioEngine.stopAllSustains()
  }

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

    const draw = (t: number) => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      beat.current = (Math.sin(t / 280) + 1) / 2
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#e7f0e4'
      ctx.fillRect(0, 0, w, h)

      ctx.fillStyle = '#cbb59a'
      ctx.fillRect(0, h * 0.78, w, h * 0.22)

      const ax = w * 0.28
      const ay = h * 0.68
      ctx.fillStyle = '#7d746e'
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.lineTo(ax + w * 0.46, ay)
      ctx.lineTo(ax + w * 0.4, ay + h * 0.05)
      ctx.lineTo(ax + w * 0.32, ay + h * 0.05)
      ctx.lineTo(ax + w * 0.32, ay + h * 0.14)
      ctx.lineTo(ax + w * 0.14, ay + h * 0.14)
      ctx.lineTo(ax + w * 0.14, ay + h * 0.05)
      ctx.lineTo(ax + w * 0.06, ay + h * 0.05)
      ctx.closePath()
      ctx.fill()

      const hx = w * 0.4
      const hy = h * 0.42
      ctx.fillStyle = '#8d5a3c'
      ctx.beginPath()
      ctx.roundRect(hx - 28, hy - h * 0.22, 56, h * 0.22, 18)
      ctx.fill()
      ctx.fillStyle = '#c4a07a'
      ctx.beginPath()
      ctx.moveTo(hx - 70, hy)
      ctx.quadraticCurveTo(hx - 78, hy + 70, hx, hy + 86)
      ctx.quadraticCurveTo(hx + 78, hy + 70, hx + 70, hy)
      ctx.quadraticCurveTo(hx, hy + 18, hx - 70, hy)
      ctx.fill()
      ctx.strokeStyle = '#6d4c38'
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.moveTo(hx - 48, hy + 18)
      ctx.quadraticCurveTo(hx, hy + 72, hx + 48, hy + 18)
      ctx.stroke()

      if (dirt.current > 0.02) {
        ctx.fillStyle = `rgba(92, 64, 42, ${0.55 * dirt.current})`
        for (let i = 0; i < 18; i += 1) {
          const dx = hx + Math.sin(i * 2.1) * 40
          const dy = hy + Math.cos(i * 1.7) * 28
          ctx.beginPath()
          ctx.ellipse(dx, dy, 10, 6, i, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (filed.current > 0) {
        ctx.strokeStyle = `rgba(232, 214, 186, ${filed.current})`
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.ellipse(hx, hy + 18, w * 0.13, h * 0.08, 0, 0.2, Math.PI - 0.2)
        ctx.stroke()
      }

      const sx = shoePos.current.x * w
      const sy = shoePos.current.y * h
      ctx.strokeStyle = '#c5ced6'
      ctx.lineWidth = 12
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(sx - 34, sy - 8)
      ctx.quadraticCurveTo(sx, sy + 48, sx + 34, sy - 8)
      ctx.stroke()
      ctx.fillStyle = '#9aa3ad'
      for (const nx of [-22, 0, 22]) {
        ctx.beginPath()
        ctx.arc(sx + nx, sy + 8, 3, 0, Math.PI * 2)
        ctx.fill()
      }

      if (stepRef.current === 'hammer' || stepRef.current === 'done') {
        ctx.strokeStyle = '#c5ced6'
        ctx.lineWidth = 9
        ctx.beginPath()
        ctx.arc(hx, hy + 10, 34, 0.25, Math.PI - 0.25)
        ctx.stroke()
        for (let i = 0; i < nailsRef.current; i += 1) {
          ctx.fillStyle = '#6f7780'
          ctx.beginPath()
          ctx.arc(hx - 24 + i * 16, hy + 28, 3.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (stepRef.current === 'hammer') {
        ctx.fillStyle = '#fff'
        ctx.fillRect(w * 0.18, 18, w * 0.64, 12)
        ctx.fillStyle = '#f0a3a8'
        ctx.fillRect(w * 0.18 + w * 0.64 * 0.42, 18, w * 0.64 * 0.5, 12)
        ctx.fillStyle = '#4a3f45'
        ctx.fillRect(w * 0.18 + w * 0.64 * beat.current - 3, 14, 6, 20)
      }

      sparks.current = sparks.current.filter((s) => s.life > 0)
      for (const s of sparks.current) {
        s.x += s.vx
        s.y += s.vy
        s.vy += 0.12
        s.life -= 0.04
        ctx.fillStyle = `rgba(255, 214, 120, ${s.life})`
        ctx.fillRect(s.x, s.y, 3, 3)
      }

      raf.current = requestAnimationFrame(draw)
    }
    raf.current = requestAnimationFrame(draw)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf.current)
    }
  }, [])

  const localPoint = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0, w: 1, h: 1 }
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height }
  }

  const nearHoof = (x: number, y: number, w: number, h: number) => {
    const dx = x - w * 0.4
    const dy = y - h * 0.48
    return dx * dx / (w * 0.28) ** 2 + dy * dy / (h * 0.3) ** 2 < 1
  }

  const applyBrushOrFile = (p: { x: number; y: number; w: number; h: number }, speed: number) => {
    const current = stepRef.current
    if (!nearHoof(p.x, p.y, p.w, p.h)) return
    const now = performance.now()
    if (current === 'brush') {
      dirt.current = Math.max(0, dirt.current - 0.01 - speed * 0.00035)
      setProgress(Math.round((1 - dirt.current) * 25))
      audioEngine.updateSustain('hoof-brush', Math.min(0.12, 0.03 + speed * 0.004))
      if (now - lastAudio.current > 140) {
        void audioEngine.play('hoof.brush', { velocity: Math.min(1.4, speed / 18) })
        lastAudio.current = now
      }
      if (dirt.current <= 0.04) {
        setStepSafe('file')
        setProgress(25)
        audioEngine.stopSustain('hoof-brush')
        haptic(12)
      }
    } else if (current === 'file') {
      filed.current = Math.min(1, filed.current + 0.012 + speed * 0.0004)
      setProgress(25 + Math.round(filed.current * 25))
      audioEngine.updateSustain('hoof-file', Math.min(0.14, 0.04 + speed * 0.004))
      if (now - lastAudio.current > 120) {
        void audioEngine.play('hoof.file', { velocity: Math.min(1.4, speed / 16) })
        lastAudio.current = now
      }
      if (filed.current >= 0.98) {
        setStepSafe('shoe')
        setProgress(50)
        audioEngine.stopSustain('hoof-file')
        haptic(12)
      }
    }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    canvas?.setPointerCapture(e.pointerId)
    void unlockAudio()
    const p = localPoint(e)
    pointer.current = { x: p.x, y: p.y, down: true }
    const current = stepRef.current
    if (current === 'brush') audioEngine.startSustain('hoof-brush', 'brush')
    if (current === 'file') audioEngine.startSustain('hoof-file', 'brush')
    if (current === 'brush' || current === 'file') applyBrushOrFile(p, 2)
    if (current === 'shoe') {
      const sx = shoePos.current.x * p.w
      const sy = shoePos.current.y * p.h
      if (Math.hypot(p.x - sx, p.y - sy) < 80) draggingShoe.current = true
    }
    if (current === 'hammer') {
      const inBeat = beat.current > 0.42 && beat.current < 0.95
      if (inBeat) {
        const next = nailsRef.current + 1
        nailsRef.current = next
        setNails(next)
        haptic([8, 16, 8])
        void audioEngine.play('hoof.hammer', { intensity: 1 })
        void audioEngine.play('hoof.clink', { intensity: 0.9 })
        for (let i = 0; i < 10; i += 1) {
          sparks.current.push({
            x: p.w * 0.4,
            y: p.h * 0.52,
            vx: Math.random() * 4 - 2,
            vy: Math.random() * -3 - 1,
            life: 1,
          })
        }
        setProgress(75 + next * 6)
        if (next >= 4) {
          setStepSafe('done')
          setProgress(100)
          void audioEngine.play('hoof.complete')
          haptic([20, 40, 20, 40, 30])
        }
      } else {
        void audioEngine.play('hoof.hammer', { intensity: 0.35 })
      }
    }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointer.current.down) return
    const p = localPoint(e)
    const speed = Math.hypot(p.x - pointer.current.x, p.y - pointer.current.y)
    pointer.current = { x: p.x, y: p.y, down: true }
    applyBrushOrFile(p, speed)
    if (stepRef.current === 'shoe' && draggingShoe.current) {
      shoePos.current = { x: p.x / p.w, y: p.y / p.h }
    }
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    pointer.current.down = false
    audioEngine.stopSustain('hoof-brush')
    audioEngine.stopSustain('hoof-file')
    if (stepRef.current === 'shoe' && draggingShoe.current) {
      draggingShoe.current = false
      const p = localPoint(e)
      if (nearHoof(p.x, p.y, p.w, p.h) || (p.y > p.h * 0.55 && p.x < p.w * 0.7)) {
        shoePos.current = { x: 0.4, y: 0.52 }
        setShoeReady(true)
        setStepSafe('hammer')
        setProgress(75)
        void audioEngine.play('hoof.snap')
        haptic(16)
      }
    }
  }

  const stepLabel =
    step === 'brush'
      ? 'Brush the mud off the hoof'
      : step === 'file'
        ? 'File the hoof edge'
        : step === 'shoe'
          ? 'Drag the horseshoe onto the hoof or anvil'
          : step === 'hammer'
            ? 'Tap when the marker is in the pink window'
            : 'Shoe fitted — lovely work'

  return (
    <GameShell title="Hoof & Shoe" onReset={reset}>
      <div className="soft-card flex flex-1 flex-col rounded-[28px] p-3">
        <div className="mb-2 flex items-center justify-between text-sm font-bold text-cocoa">
          <span>{stepLabel}</span>
          <span>{progress}%</span>
        </div>
        <div className="mb-3 h-3 overflow-hidden rounded-full bg-white/80">
          <div className="meter-fill h-full rounded-full bg-[#9dccb0]" style={{ width: `${progress}%` }} />
        </div>
        <div className="mb-2 flex gap-2 text-xs font-extrabold">
          {STEPS.map((s) => (
            <span
              key={s}
              className={`rounded-full px-2 py-1 ${step === s || (step === 'done' && s === 'hammer') ? 'bg-[#c9e4d4]' : 'bg-white/70'}`}
            >
              {s}
            </span>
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
        {step === 'done' && (
          <p className="mt-3 text-center font-display text-xl font-bold">Completed — tap Reset for another shoe.</p>
        )}
        {step === 'shoe' && !shoeReady && (
          <p className="mt-2 text-center text-xs font-bold text-cocoa">The horseshoe starts on the right. Drag it into place.</p>
        )}
      </div>
    </GameShell>
  )
}
