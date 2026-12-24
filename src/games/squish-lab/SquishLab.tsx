import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { audioEngine } from '../../audio/engine'
import { GameShell } from '../../components/GameShell'
import { useSettings } from '../../context/SettingsContext'
import type { SquishKind } from '../../types/game'

const SQUISHIES: Array<{ id: SquishKind; label: string; color: string; shade: string }> = [
  { id: 'mochi-cat', label: 'Mochi cat', color: '#f7d6ea', shade: '#e7b4d0' },
  { id: 'cloud-bread', label: 'Cloud bread', color: '#fff4d8', shade: '#f0ddb0' },
  { id: 'stress-cube', label: 'Stress cube', color: '#c9e4d4', shade: '#9dccb0' },
  { id: 'jelly-bear', label: 'Jelly bear', color: '#f6c7b8', shade: '#e3a894' },
]

export function SquishLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { unlockAudio, haptic } = useSettings()
  const [kind, setKind] = useState<SquishKind>('mochi-cat')
  const kindRef = useRef(kind)
  useEffect(() => {
    kindRef.current = kind
  }, [kind])
  const phys = useRef({
    sx: 1,
    sy: 1,
    tx: 1,
    ty: 1,
    ox: 0,
    oy: 0,
    press: 0,
    down: false,
    lastX: 0,
    lastY: 0,
    vel: 0,
  })
  const raf = useRef(0)
  const lastSound = useRef(0)

  const reset = () => {
    phys.current = { sx: 1, sy: 1, tx: 1, ty: 1, ox: 0, oy: 0, press: 0, down: false, lastX: 0, lastY: 0, vel: 0 }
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

    const draw = () => {
      const p = phys.current
      p.sx += (p.tx - p.sx) * (p.down ? 0.35 : 0.07)
      p.sy += (p.ty - p.sy) * (p.down ? 0.35 : 0.07)
      p.press += ((p.down ? 1 : 0) - p.press) * 0.16
      if (!p.down) {
        p.tx += (1 - p.tx) * 0.045
        p.ty += (1 - p.ty) * 0.045
        p.ox *= 0.92
        p.oy *= 0.92
      }

      const w = canvas.clientWidth
      const h = canvas.clientHeight
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#f4eefe'
      ctx.fillRect(0, 0, w, h)

      const current = SQUISHIES.find((s) => s.id === kindRef.current) ?? SQUISHIES[0]
      const cx = w / 2 + p.ox
      const cy = h / 2 + p.oy
      const rx = Math.min(w, h) * 0.22 * p.sx
      const ry = Math.min(w, h) * 0.22 * p.sy
      const compress = Math.min(1, p.press)

      ctx.save()
      ctx.translate(cx, cy)
      ctx.fillStyle = current.shade
      ctx.beginPath()
      ctx.ellipse(8, 14, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = current.color
      ctx.globalAlpha = 1 - compress * 0.18
      ctx.beginPath()
      if (kindRef.current === 'stress-cube') {
        ctx.roundRect(-rx, -ry, rx * 2, ry * 2, 18)
      } else {
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.globalAlpha = 1

      if (kindRef.current === 'mochi-cat' || kindRef.current === 'jelly-bear') {
        ctx.fillStyle = current.color
        ctx.beginPath()
        ctx.ellipse(-rx * 0.55, -ry * 0.85, rx * 0.28, ry * 0.32, 0, 0, Math.PI * 2)
        ctx.ellipse(rx * 0.55, -ry * 0.85, rx * 0.28, ry * 0.32, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.fillStyle = '#4a3f45'
      ctx.beginPath()
      ctx.ellipse(-rx * 0.28, -ry * 0.08, 5, 6 + compress * 3, 0, 0, Math.PI * 2)
      ctx.ellipse(rx * 0.28, -ry * 0.08, 5, 6 + compress * 3, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#c97b84'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(0, ry * 0.18, 12, 0.15, Math.PI - 0.15)
      ctx.stroke()
      ctx.restore()

      raf.current = requestAnimationFrame(draw)
    }
    raf.current = requestAnimationFrame(draw)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf.current)
    }
  }, [])

  const point = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0, w: 1, h: 1 }
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    canvasRef.current?.setPointerCapture(e.pointerId)
    void unlockAudio()
    const p = point(e)
    phys.current.down = true
    phys.current.lastX = p.x
    phys.current.lastY = p.y
    phys.current.tx = 1.48
    phys.current.ty = 0.52
    phys.current.sx = 1.28
    phys.current.sy = 0.68
    haptic(14)
    void audioEngine.play('squish.press', { intensity: 0.9, velocity: 0.6 })
    audioEngine.startSustain('squish', 'stretch')
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!phys.current.down) return
    const p = point(e)
    const dx = p.x - phys.current.lastX
    const dy = p.y - phys.current.lastY
    const vel = Math.hypot(dx, dy)
    phys.current.vel = vel
    phys.current.lastX = p.x
    phys.current.lastY = p.y
    phys.current.ox += dx * 0.45
    phys.current.oy += dy * 0.45
    phys.current.tx = 1.48 + Math.min(0.55, Math.abs(phys.current.ox) / 140)
    phys.current.ty = 0.52 - Math.min(0.12, Math.abs(phys.current.oy) / 280)
    audioEngine.updateSustain('squish', Math.min(0.12, vel * 0.006))
    const now = performance.now()
    if (vel > 4 && now - lastSound.current > 90) {
      void audioEngine.play('squish.stretch', { velocity: Math.min(1.5, vel / 14), intensity: 0.7 })
      lastSound.current = now
    }
  }

  const onPointerUp = () => {
    if (!phys.current.down) return
    phys.current.down = false
    phys.current.tx = 0.82
    phys.current.ty = 1.28
    audioEngine.stopSustain('squish')
    void audioEngine.play('squish.release', { intensity: 0.85 })
    haptic(10)
  }

  return (
    <GameShell title="Squish Lab" onReset={reset}>
      <div className="soft-card flex flex-1 flex-col rounded-[28px] p-3">
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SQUISHIES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setKind(s.id)
                reset()
              }}
              className={`rounded-2xl px-3 py-2 text-sm font-extrabold ${kind === s.id ? 'bg-[#d9c8ef]' : 'bg-white/80'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <canvas
          ref={canvasRef}
          className="game-stage min-h-[340px] w-full flex-1 rounded-[22px]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <p className="mt-3 text-center text-xs font-bold text-cocoa">Press, hold, and drag to stretch. Release for a slow rebound.</p>
      </div>
    </GameShell>
  )
}
