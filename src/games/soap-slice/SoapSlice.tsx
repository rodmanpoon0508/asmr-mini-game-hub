import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { audioEngine } from '../../audio/engine'
import { GameShell } from '../../components/GameShell'
import { useSettings } from '../../context/SettingsContext'
import type { SoapKind, SoapTool } from '../../types/game'

const COLS = 6
const ROWS = 4
const LAYERS = 3

type Cell = { layers: number }

type Particle = {
  kind: 'curl' | 'cube'
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  w: number
  h: number
  color: string
  life: number
  grounded: boolean
}

const SOAPS: Array<{
  id: SoapKind
  label: string
  base: string
  accent: string
  shine: string
  alpha: number
}> = [
  { id: 'pastel-swirl', label: 'Pastel Swirl', base: '#f7c7d8', accent: '#d9c8ef', shine: '#fff4f8', alpha: 1 },
  { id: 'honeycomb', label: 'Honeycomb Yellow', base: '#f3d56a', accent: '#e0b43a', shine: '#fff4c4', alpha: 1 },
  { id: 'mint-glycerin', label: 'Mint Glycerin', base: '#b7ead4', accent: '#7dceb0', shine: '#e8fff6', alpha: 0.78 },
  { id: 'lavender-marble', label: 'Lavender Marble', base: '#d5c4ee', accent: '#b39ad8', shine: '#f4eefe', alpha: 0.94 },
]

const TOOLS: Array<{ id: SoapTool; label: string }> = [
  { id: 'box-cutter', label: 'Box Cutter' },
  { id: 'wavy-blade', label: 'Wavy Blade' },
  { id: 'scoop', label: 'Scoop' },
]

function makeCells(): Cell[] {
  return Array.from({ length: COLS * ROWS }, () => ({ layers: LAYERS }))
}

export function SoapSlice() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { unlockAudio, haptic } = useSettings()
  const [kind, setKind] = useState<SoapKind>('pastel-swirl')
  const [tool, setTool] = useState<SoapTool>('box-cutter')
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const kindRef = useRef(kind)
  const toolRef = useRef(tool)
  const cells = useRef<Cell[]>(makeCells())
  const particles = useRef<Particle[]>([])
  const pointer = useRef({ x: 0, y: 0, down: false })
  const lastCell = useRef(-1)
  const strokeCells = useRef(new Set<number>())
  const lastLine = useRef('')
  const popMode = useRef(false)
  const raf = useRef(0)
  const lastSound = useRef(0)
  const finished = useRef(false)

  useEffect(() => {
    kindRef.current = kind
  }, [kind])
  useEffect(() => {
    toolRef.current = tool
  }, [tool])

  const soap = () => SOAPS.find((s) => s.id === kindRef.current) ?? SOAPS[0]

  const remaining = () => cells.current.reduce((sum, cell) => sum + cell.layers, 0)

  const refreshProgress = () => {
    const total = COLS * ROWS * LAYERS
    const next = Math.round((1 - remaining() / total) * 100)
    setProgress(next)
    if (next >= 100 && !finished.current) {
      finished.current = true
      setDone(true)
      void audioEngine.play('soap.complete')
      haptic([16, 28, 16])
    }
  }

  const reset = () => {
    cells.current = makeCells()
    particles.current = []
    lastCell.current = -1
    strokeCells.current = new Set()
    lastLine.current = ''
    popMode.current = false
    finished.current = false
    pointer.current.down = false
    setProgress(0)
    setDone(false)
    audioEngine.stopAllSustains()
  }

  const spawn = (kindName: 'curl' | 'cube', x: number, y: number, color: string) => {
    const cube = kindName === 'cube'
    particles.current.push({
      kind: kindName,
      x,
      y,
      vx: (Math.random() - 0.5) * (cube ? 3.2 : 2.2),
      vy: cube ? -1.4 - Math.random() * 1.6 : -0.6 - Math.random(),
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.28,
      w: cube ? 14 + Math.random() * 6 : 16 + Math.random() * 10,
      h: cube ? 12 + Math.random() * 5 : 5 + Math.random() * 3,
      color,
      life: 1,
      grounded: false,
    })
    if (particles.current.length > 48) particles.current.splice(0, particles.current.length - 48)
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

    const barRect = (w: number, h: number) => {
      const bw = Math.min(w * 0.72, 420)
      const bh = Math.min(h * 0.38, 180)
      return { x: (w - bw) / 2, y: h * 0.18, w: bw, h: bh }
    }

    const drawSoapPattern = (bar: { x: number; y: number; w: number; h: number }, look: (typeof SOAPS)[0]) => {
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(bar.x, bar.y, bar.w, bar.h, 16)
      ctx.clip()
      ctx.globalAlpha = look.alpha
      ctx.fillStyle = look.base
      ctx.fillRect(bar.x, bar.y, bar.w, bar.h)
      if (look.id === 'pastel-swirl') {
        ctx.strokeStyle = look.accent
        ctx.lineWidth = 8
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath()
          ctx.moveTo(bar.x + 8, bar.y + 18 + i * 28)
          ctx.bezierCurveTo(bar.x + bar.w * 0.3, bar.y + i * 22, bar.x + bar.w * 0.6, bar.y + 40 + i * 18, bar.x + bar.w - 8, bar.y + 16 + i * 26)
          ctx.stroke()
        }
      } else if (look.id === 'honeycomb') {
        ctx.strokeStyle = look.accent
        ctx.lineWidth = 2
        const size = 16
        for (let y = bar.y; y < bar.y + bar.h + size; y += size * 0.86) {
          for (let x = bar.x; x < bar.x + bar.w + size; x += size * 1.5) {
            const ox = ((Math.round((y - bar.y) / (size * 0.86)) % 2) * size * 0.75)
            ctx.beginPath()
            for (let k = 0; k < 6; k += 1) {
              const a = (Math.PI / 3) * k
              const px = x + ox + Math.cos(a) * 8
              const py = y + Math.sin(a) * 8
              if (k === 0) ctx.moveTo(px, py)
              else ctx.lineTo(px, py)
            }
            ctx.closePath()
            ctx.stroke()
          }
        }
      } else if (look.id === 'mint-glycerin') {
        ctx.fillStyle = look.shine
        ctx.globalAlpha = 0.35
        ctx.beginPath()
        ctx.ellipse(bar.x + bar.w * 0.32, bar.y + bar.h * 0.3, bar.w * 0.22, bar.h * 0.18, -0.4, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.strokeStyle = look.accent
        ctx.lineWidth = 3
        for (let i = 0; i < 7; i += 1) {
          ctx.beginPath()
          ctx.moveTo(bar.x + 10 + i * 18, bar.y + 6)
          ctx.quadraticCurveTo(bar.x + 40 + i * 12, bar.y + bar.h * 0.5, bar.x + 8 + i * 22, bar.y + bar.h - 8)
          ctx.stroke()
        }
      }
      ctx.restore()
    }

    const draw = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const look = soap()
      const bar = barRect(w, h)
      const trayY = h * 0.68
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#f6eadc'
      ctx.fillRect(0, 0, w, h)

      ctx.fillStyle = '#c4a07a'
      ctx.beginPath()
      ctx.roundRect(w * 0.06, trayY, w * 0.88, h * 0.26, 18)
      ctx.fill()
      ctx.strokeStyle = 'rgba(120, 82, 48, 0.28)'
      ctx.lineWidth = 2
      for (let i = 0; i < 7; i += 1) {
        ctx.beginPath()
        ctx.moveTo(w * 0.1, trayY + 12 + i * 10)
        ctx.lineTo(w * 0.9, trayY + 10 + i * 10)
        ctx.stroke()
      }

      const avg = remaining() / (COLS * ROWS * LAYERS)
      if (avg > 0.01) {
        ctx.save()
        ctx.globalAlpha = 0.35 + avg * 0.65
        drawSoapPattern(bar, look)
        ctx.restore()

        const cw = bar.w / COLS
        const ch = bar.h / ROWS
        for (let r = 0; r < ROWS; r += 1) {
          for (let c = 0; c < COLS; c += 1) {
            const cell = cells.current[r * COLS + c]
            const shaved = 1 - cell.layers / LAYERS
            if (shaved <= 0) continue
            ctx.fillStyle = `rgba(255, 248, 240, ${0.18 + shaved * 0.55})`
            ctx.fillRect(bar.x + c * cw + 1, bar.y + r * ch + 1, cw - 2, ch - 2)
          }
        }

        ctx.strokeStyle = 'rgba(255,255,255,0.45)'
        ctx.lineWidth = 1.5
        for (let c = 1; c < COLS; c += 1) {
          ctx.beginPath()
          ctx.moveTo(bar.x + c * cw, bar.y + 6)
          ctx.lineTo(bar.x + c * cw, bar.y + bar.h - 6)
          ctx.stroke()
        }
        for (let r = 1; r < ROWS; r += 1) {
          ctx.beginPath()
          ctx.moveTo(bar.x + 6, bar.y + r * ch)
          ctx.lineTo(bar.x + bar.w - 6, bar.y + r * ch)
          ctx.stroke()
        }
      }

      particles.current = particles.current.filter((p) => p.life > 0.02)
      for (const p of particles.current) {
        p.vy += 0.28
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        const floor = trayY + h * 0.16
        if (p.y + p.h > floor) {
          p.y = floor - p.h
          if (!p.grounded && Math.abs(p.vy) > 1.2) {
            p.vy *= -0.38
            p.vx *= 0.72
            p.vr *= 0.6
            if (p.kind === 'cube') void audioEngine.play('soap.clatter', { intensity: 0.55 })
          } else {
            p.vy = 0
            p.vx *= 0.86
            p.grounded = true
            p.life -= 0.004
          }
        }
        ctx.fillStyle = 'rgba(90, 60, 40, 0.16)'
        ctx.beginPath()
        ctx.ellipse(p.x, floor + 4, p.w * 0.45, 3.2, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.globalAlpha = Math.max(0.2, p.life)
        ctx.fillStyle = p.color
        if (p.kind === 'cube') {
          ctx.beginPath()
          ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 3)
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.moveTo(-p.w / 2, 0)
          ctx.quadraticCurveTo(0, -p.h * 1.8, p.w / 2, 0)
          ctx.quadraticCurveTo(0, p.h, -p.w / 2, 0)
          ctx.fill()
        }
        ctx.restore()
      }

      if (pointer.current.down) {
        ctx.save()
        ctx.translate(pointer.current.x, pointer.current.y)
        const currentTool = toolRef.current
        if (currentTool === 'box-cutter') {
          ctx.rotate(-0.7)
          ctx.fillStyle = '#d9dee4'
          ctx.fillRect(-4, -28, 8, 34)
          ctx.fillStyle = '#8b949c'
          ctx.fillRect(-7, 4, 14, 8)
        } else if (currentTool === 'wavy-blade') {
          ctx.rotate(-0.4)
          ctx.strokeStyle = '#c5ced6'
          ctx.lineWidth = 5
          ctx.beginPath()
          ctx.moveTo(-16, 8)
          ctx.quadraticCurveTo(-8, -6, 0, 8)
          ctx.quadraticCurveTo(8, 22, 16, 8)
          ctx.stroke()
        } else {
          ctx.fillStyle = '#efe4d4'
          ctx.beginPath()
          ctx.ellipse(0, 0, 12, 8, 0.4, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#c4a07a'
          ctx.fillRect(-3, -22, 6, 18)
        }
        ctx.restore()
      }

      raf.current = requestAnimationFrame(draw)
    }
    raf.current = requestAnimationFrame(draw)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf.current)
      audioEngine.stopAllSustains()
    }
  }, [])

  const local = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0, w: 1, h: 1 }
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height }
  }

  const barRect = (w: number, h: number) => {
    const bw = Math.min(w * 0.72, 420)
    const bh = Math.min(h * 0.38, 180)
    return { x: (w - bw) / 2, y: h * 0.18, w: bw, h: bh }
  }

  const cellAt = (x: number, y: number, w: number, h: number) => {
    const bar = barRect(w, h)
    if (x < bar.x || y < bar.y || x > bar.x + bar.w || y > bar.y + bar.h) return -1
    const c = Math.min(COLS - 1, Math.floor(((x - bar.x) / bar.w) * COLS))
    const r = Math.min(ROWS - 1, Math.floor(((y - bar.y) / bar.h) * ROWS))
    return r * COLS + c
  }

  const popCell = (index: number, w: number, h: number) => {
    const cell = cells.current[index]
    if (!cell || cell.layers <= 0) return false
    cell.layers = 0
    const bar = barRect(w, h)
    const c = index % COLS
    const r = Math.floor(index / COLS)
    const look = soap()
    spawn('cube', bar.x + (c + 0.5) * (bar.w / COLS), bar.y + (r + 0.5) * (bar.h / ROWS), look.base)
    return true
  }

  const nearGridLine = (x: number, y: number, w: number, h: number) => {
    const bar = barRect(w, h)
    if (x < bar.x - 8 || y < bar.y - 8 || x > bar.x + bar.w + 8 || y > bar.y + bar.h + 8) return null
    const cw = bar.w / COLS
    const ch = bar.h / ROWS
    for (let c = 1; c < COLS; c += 1) {
      if (Math.abs(x - (bar.x + c * cw)) < 6) return { axis: 'v' as const, i: c }
    }
    for (let r = 1; r < ROWS; r += 1) {
      if (Math.abs(y - (bar.y + r * ch)) < 6) return { axis: 'h' as const, i: r }
    }
    return null
  }

  const popLine = (line: { axis: 'v' | 'h'; i: number }, w: number, h: number) => {
    let popped = 0
    if (line.axis === 'v') {
      for (let r = 0; r < ROWS; r += 1) {
        if (popCell(r * COLS + line.i - 1, w, h)) popped += 1
        if (popCell(r * COLS + line.i, w, h)) popped += 1
      }
    } else {
      for (let c = 0; c < COLS; c += 1) {
        if (popCell((line.i - 1) * COLS + c, w, h)) popped += 1
        if (popCell(line.i * COLS + c, w, h)) popped += 1
      }
    }
    if (popped) {
      haptic(12)
      void audioEngine.play('soap.cut', { intensity: 1, velocity: 0.9 })
      refreshProgress()
    }
  }

  const shaveAt = (x: number, y: number, w: number, h: number, speed: number) => {
    if (finished.current) return
    const index = cellAt(x, y, w, h)
    if (index < 0) return
    const cell = cells.current[index]
    if (cell.layers <= 0) return
    const currentTool = toolRef.current
    const amount = currentTool === 'scoop' ? 2 : 1
    if (strokeCells.current.has(index)) return
    strokeCells.current.add(index)
    lastCell.current = index
    cell.layers = Math.max(0, cell.layers - amount)
    const look = soap()
    spawn(currentTool === 'scoop' || cell.layers === 0 ? 'cube' : 'curl', x, y, look.shine)
    if (currentTool === 'wavy-blade') spawn('curl', x + 8, y + 4, look.accent)
    refreshProgress()
    const now = performance.now()
    if (now - lastSound.current > 70) {
      const velocity = Math.min(1.5, 0.4 + speed / 18)
      void audioEngine.play(currentTool === 'box-cutter' ? 'soap.scrape' : 'soap.cut', {
        velocity,
        intensity: 0.75 + Math.min(0.3, speed / 40),
      })
      lastSound.current = now
    }
    audioEngine.updateSustain('soap-scrape', Math.min(0.12, 0.03 + speed * 0.004))
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    canvasRef.current?.setPointerCapture(e.pointerId)
    void unlockAudio()
    const p = local(e)
    pointer.current = { x: p.x, y: p.y, down: true }
    lastCell.current = -1
    strokeCells.current = new Set()
    const line = nearGridLine(p.x, p.y, p.w, p.h)
    popMode.current = Boolean(line)
    if (line) {
      lastLine.current = `${line.axis}${line.i}`
      popLine(line, p.w, p.h)
      return
    }
    audioEngine.startSustain('soap-scrape', 'scrape')
    shaveAt(p.x, p.y, p.w, p.h, 4)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointer.current.down) return
    const p = local(e)
    const dx = p.x - pointer.current.x
    const dy = p.y - pointer.current.y
    const speed = Math.hypot(dx, dy)
    const steps = Math.max(1, Math.ceil(speed / 10))
    pointer.current = { x: p.x, y: p.y, down: true }
    const line = popMode.current ? nearGridLine(p.x, p.y, p.w, p.h) : null
    if (line) {
      const key = `${line.axis}${line.i}`
      if (key !== lastLine.current) {
        lastLine.current = key
        popLine(line, p.w, p.h)
      }
      return
    }
    lastLine.current = ''
    for (let i = 1; i <= steps; i += 1) {
      shaveAt(p.x - dx + (dx * i) / steps, p.y - dy + (dy * i) / steps, p.w, p.h, speed)
    }
  }

  const onPointerUp = () => {
    pointer.current.down = false
    lastCell.current = -1
    strokeCells.current = new Set()
    lastLine.current = ''
    popMode.current = false
    audioEngine.stopSustain('soap-scrape')
  }

  return (
    <GameShell title="Soap Slice" onReset={reset}>
      <div className="soft-card flex flex-1 flex-col rounded-[28px] p-3">
        <div className="mb-2 flex items-center justify-between text-sm font-bold text-cocoa">
          <span>{done ? 'Bar fully carved — lovely curls' : 'Slice layers or pop the grid into cubes'}</span>
          <span>{progress}%</span>
        </div>
        <div className="mb-3 h-3 overflow-hidden rounded-full bg-white/80">
          <div className="meter-fill h-full rounded-full bg-[#f0b9a0]" style={{ width: `${progress}%` }} />
        </div>
        <div className="mb-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SOAPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setKind(s.id)
                reset()
              }}
              className={`rounded-2xl px-2 py-2 text-xs font-extrabold sm:text-sm ${kind === s.id ? 'bg-[#f3d7c4]' : 'bg-white/80'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="mb-3 grid grid-cols-3 gap-2">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              className={`rounded-2xl px-2 py-2 text-xs font-extrabold sm:text-sm ${tool === t.id ? 'bg-[#f6d3b0]' : 'bg-white/80'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative min-h-[240px] flex-1 sm:min-h-[320px]">
          <canvas
            ref={canvasRef}
            className="game-stage absolute inset-0 h-full w-full rounded-[22px]"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />
          {done && (
            <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-full bg-white/90 px-3 py-2 text-center font-display text-lg font-bold">
              Completed — tap Reset for a new bar.
            </p>
          )}
        </div>
      </div>
    </GameShell>
  )
}
