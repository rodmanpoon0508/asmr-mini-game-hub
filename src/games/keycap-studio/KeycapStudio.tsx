import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { audioEngine } from '../../audio/engine'
import { GameShell } from '../../components/GameShell'
import { useSettings } from '../../context/SettingsContext'
import type { KeycapLayout, KeycapProfile, KeycapStep, KeycapTheme } from '../../types/game'

type KeyDef = { id: string; label: string; code: string; w: number; stab?: boolean }

const THEMES: Array<{ id: KeycapTheme; label: string; cap: string; legend: string; shine: string }> = [
  { id: 'matcha', label: 'Matcha', cap: '#c9e4d4', legend: '#3f5a48', shine: '#e7f6ee' },
  { id: 'pudding', label: 'Pudding', cap: '#f4efe4', legend: '#6d5560', shine: '#fffaf2' },
  { id: 'retro-cream', label: 'Retro Cream', cap: '#f0ddb0', legend: '#6a5340', shine: '#fff6dc' },
  { id: 'pastel-pink', label: 'Pastel Pink', cap: '#f4c7c3', legend: '#6a4450', shine: '#ffe8e6' },
]

const PROFILES: Array<{ id: KeycapProfile; label: string; sound: 'keycap.thock' | 'keycap.creamy' | 'keycap.clicky' }> = [
  { id: 'thocky', label: 'Thocky', sound: 'keycap.thock' },
  { id: 'creamy', label: 'Creamy', sound: 'keycap.creamy' },
  { id: 'clicky', label: 'Clicky', sound: 'keycap.clicky' },
]

const MACRO_KEYS: KeyDef[][] = [
  [
    { id: '1', label: '1', code: 'Digit1', w: 1 },
    { id: '2', label: '2', code: 'Digit2', w: 1 },
    { id: '3', label: '3', code: 'Digit3', w: 1 },
    { id: '4', label: '4', code: 'Digit4', w: 1 },
  ],
  [
    { id: 'q', label: 'Q', code: 'KeyQ', w: 1 },
    { id: 'w', label: 'W', code: 'KeyW', w: 1 },
    { id: 'e', label: 'E', code: 'KeyE', w: 1 },
    { id: 'r', label: 'R', code: 'KeyR', w: 1 },
  ],
  [
    { id: 'a', label: 'A', code: 'KeyA', w: 1 },
    { id: 's', label: 'S', code: 'KeyS', w: 1 },
    { id: 'd', label: 'D', code: 'KeyD', w: 1 },
    { id: 'f', label: 'F', code: 'KeyF', w: 1 },
  ],
  [
    { id: 'z', label: 'Z', code: 'KeyZ', w: 1 },
    { id: 'x', label: 'X', code: 'KeyX', w: 1 },
    { id: 'c', label: 'C', code: 'KeyC', w: 1 },
    { id: 'v', label: 'V', code: 'KeyV', w: 1 },
  ],
]

const SIXTY_KEYS: KeyDef[][] = [
  [
    { id: 'esc', label: 'Esc', code: 'Escape', w: 1 },
    { id: '1', label: '1', code: 'Digit1', w: 1 },
    { id: '2', label: '2', code: 'Digit2', w: 1 },
    { id: '3', label: '3', code: 'Digit3', w: 1 },
    { id: '4', label: '4', code: 'Digit4', w: 1 },
    { id: '5', label: '5', code: 'Digit5', w: 1 },
    { id: '6', label: '6', code: 'Digit6', w: 1 },
    { id: '7', label: '7', code: 'Digit7', w: 1 },
    { id: '8', label: '8', code: 'Digit8', w: 1 },
    { id: '9', label: '9', code: 'Digit9', w: 1 },
    { id: '0', label: '0', code: 'Digit0', w: 1 },
    { id: 'bk', label: 'Bk', code: 'Backspace', w: 1.6, stab: true },
  ],
  [
    { id: 'tab', label: 'Tab', code: 'Tab', w: 1.3 },
    { id: 'q', label: 'Q', code: 'KeyQ', w: 1 },
    { id: 'w', label: 'W', code: 'KeyW', w: 1 },
    { id: 'e', label: 'E', code: 'KeyE', w: 1 },
    { id: 'r', label: 'R', code: 'KeyR', w: 1 },
    { id: 't', label: 'T', code: 'KeyT', w: 1 },
    { id: 'y', label: 'Y', code: 'KeyY', w: 1 },
    { id: 'u', label: 'U', code: 'KeyU', w: 1 },
    { id: 'i', label: 'I', code: 'KeyI', w: 1 },
    { id: 'o', label: 'O', code: 'KeyO', w: 1 },
    { id: 'p', label: 'P', code: 'KeyP', w: 1 },
    { id: 'ent', label: 'Enter', code: 'Enter', w: 1.5, stab: true },
  ],
  [
    { id: 'caps', label: 'Caps', code: 'CapsLock', w: 1.5 },
    { id: 'a', label: 'A', code: 'KeyA', w: 1 },
    { id: 's', label: 'S', code: 'KeyS', w: 1 },
    { id: 'd', label: 'D', code: 'KeyD', w: 1 },
    { id: 'f', label: 'F', code: 'KeyF', w: 1 },
    { id: 'g', label: 'G', code: 'KeyG', w: 1 },
    { id: 'h', label: 'H', code: 'KeyH', w: 1 },
    { id: 'j', label: 'J', code: 'KeyJ', w: 1 },
    { id: 'k', label: 'K', code: 'KeyK', w: 1 },
    { id: 'l', label: 'L', code: 'KeyL', w: 1 },
    { id: 'shift', label: 'Shift', code: 'ShiftLeft', w: 1.8, stab: true },
  ],
  [
    { id: 'ctrl', label: 'Ctrl', code: 'ControlLeft', w: 1.2 },
    { id: 'alt', label: 'Alt', code: 'AltLeft', w: 1.2 },
    { id: 'sp', label: 'Space', code: 'Space', w: 5.4, stab: true },
    { id: 'fn', label: 'Fn', code: 'Fn', w: 1.2 },
    { id: 'rctrl', label: 'Ctrl', code: 'ControlRight', w: 1.2 },
  ],
]

function flatten(rows: KeyDef[][]) {
  return rows.flat()
}

function emptyMap(rows: KeyDef[][]) {
  return Object.fromEntries(flatten(rows).map((key) => [key.id, 0])) as Record<string, number>
}

function falseMap(rows: KeyDef[][]) {
  return Object.fromEntries(flatten(rows).map((key) => [key.id, false])) as Record<string, boolean>
}

export function KeycapStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { unlockAudio, haptic } = useSettings()
  const [layout, setLayout] = useState<KeycapLayout>('macro')
  const [step, setStep] = useState<KeycapStep>('lube')
  const [theme, setTheme] = useState<KeycapTheme>('matcha')
  const [profile, setProfile] = useState<KeycapProfile>('thocky')
  const [lubePct, setLubePct] = useState(0)
  const [switches, setSwitches] = useState<Record<string, boolean>>(() => falseMap(MACRO_KEYS))
  const [caps, setCaps] = useState<Record<string, boolean>>(() => falseMap(MACRO_KEYS))
  const [pressed, setPressed] = useState<Record<string, boolean>>({})
  const [ripples, setRipples] = useState<Array<{ id: number; keyId: string }>>([])
  const layoutRef = useRef(layout)
  const stepRef = useRef(step)
  const lube = useRef<Record<string, number>>(emptyMap(MACRO_KEYS))
  const pointer = useRef({ x: 0, y: 0, down: false })
  const draggingSwitch = useRef(false)
  const raf = useRef(0)
  const lastSound = useRef(0)
  const lubeDone = useRef(false)
  const rippleId = useRef(0)
  const timers = useRef<number[]>([])
  const profileRef = useRef(profile)
  const switchesRef = useRef(switches)
  const capsRef = useRef(caps)

  const rows = layout === 'macro' ? MACRO_KEYS : SIXTY_KEYS
  const keys = useMemo(() => flatten(rows), [rows])
  const look = THEMES.find((t) => t.id === theme) ?? THEMES[0]

  useEffect(() => {
    layoutRef.current = layout
  }, [layout])
  useEffect(() => {
    stepRef.current = step
  }, [step])
  useEffect(() => {
    profileRef.current = profile
  }, [profile])
  useEffect(() => {
    switchesRef.current = switches
  }, [switches])
  useEffect(() => {
    capsRef.current = caps
  }, [caps])

  const currentRows = () => (layoutRef.current === 'macro' ? MACRO_KEYS : SIXTY_KEYS)

  const clearTimers = () => {
    for (const id of timers.current) window.clearTimeout(id)
    timers.current = []
  }

  const resetBoard = (nextLayout: KeycapLayout) => {
    const nextRows = nextLayout === 'macro' ? MACRO_KEYS : SIXTY_KEYS
    lube.current = emptyMap(nextRows)
    setSwitches(falseMap(nextRows))
    setCaps(falseMap(nextRows))
    setPressed({})
    setRipples([])
    setLubePct(0)
    setStep('lube')
    lubeDone.current = false
    draggingSwitch.current = false
    pointer.current.down = false
    clearTimers()
    audioEngine.stopAllSustains()
  }

  const reset = () => resetBoard(layout)

  const lubeProgress = () => {
    const values = Object.values(lube.current)
    if (!values.length) return 0
    return values.reduce((sum, v) => sum + v, 0) / values.length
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

    const slotRects = (w: number, h: number) => {
      const boardRows = currentRows()
      const pad = 16
      const gap = 6
      const maxUnits = Math.max(...boardRows.map((row) => row.reduce((sum, key) => sum + key.w, 0)))
      const unit = Math.min((w - pad * 2 - gap * (maxUnits - 1)) / maxUnits, (h - pad * 2) / (boardRows.length + 0.4) - gap)
      const boardW = maxUnits * unit + (maxUnits - 1) * gap
      const boardH = boardRows.length * unit + (boardRows.length - 1) * gap
      const ox = (w - boardW) / 2
      const oy = (h - boardH) / 2
      const slots: Array<KeyDef & { x: number; y: number; s: number }> = []
      boardRows.forEach((row, r) => {
        let x = ox
        row.forEach((key) => {
          const sw = key.w * unit + (key.w - 1) * gap
          slots.push({ ...key, x, y: oy + r * (unit + gap), s: unit, w: sw })
          x += sw + gap
        })
      })
      return slots
    }

    const draw = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#e7efe4'
      ctx.fillRect(0, 0, w, h)
      if (stepRef.current !== 'lube') {
        raf.current = requestAnimationFrame(draw)
        return
      }
      ctx.fillStyle = '#8d9a86'
      ctx.beginPath()
      ctx.roundRect(10, 10, w - 20, h - 20, 18)
      ctx.fill()
      const slots = slotRects(w, h)
      for (const slot of slots) {
        const cover = lube.current[slot.id] ?? 0
        ctx.fillStyle = '#6f7c6a'
        ctx.beginPath()
        ctx.roundRect(slot.x, slot.y, slot.w, slot.s, 6)
        ctx.fill()
        ctx.fillStyle = `rgba(232, 214, 150, ${0.15 + cover * 0.8})`
        ctx.beginPath()
        ctx.roundRect(slot.x + 4, slot.y + 4, slot.w - 8, slot.s - 8, 4)
        ctx.fill()
        if (slot.stab) {
          ctx.strokeStyle = cover > 0.6 ? '#f0ddb0' : '#c5ced6'
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.moveTo(slot.x + 8, slot.y + slot.s / 2)
          ctx.lineTo(slot.x + slot.w - 8, slot.y + slot.s / 2)
          ctx.stroke()
        }
      }
      if (pointer.current.down) {
        ctx.save()
        ctx.translate(pointer.current.x, pointer.current.y)
        ctx.rotate(-0.5)
        ctx.fillStyle = '#f4efe4'
        ctx.fillRect(-4, -26, 8, 22)
        ctx.fillStyle = '#c9e4d4'
        ctx.fillRect(-10, -4, 20, 10)
        ctx.restore()
      }
      raf.current = requestAnimationFrame(draw)
    }
    raf.current = requestAnimationFrame(draw)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf.current)
      audioEngine.stopAllSustains()
      clearTimers()
    }
  }, [])

  const local = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0, w: 1, h: 1 }
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height }
  }

  const slotsFor = (w: number, h: number) => {
    const boardRows = currentRows()
    const pad = 16
    const gap = 6
    const maxUnits = Math.max(...boardRows.map((row) => row.reduce((sum, key) => sum + key.w, 0)))
    const unit = Math.min((w - pad * 2 - gap * (maxUnits - 1)) / maxUnits, (h - pad * 2) / (boardRows.length + 0.4) - gap)
    const boardW = maxUnits * unit + (maxUnits - 1) * gap
    const boardH = boardRows.length * unit + (boardRows.length - 1) * gap
    const ox = (w - boardW) / 2
    const oy = (h - boardH) / 2
    const slots: Array<KeyDef & { x: number; y: number; s: number; sw: number }> = []
    boardRows.forEach((row, r) => {
      let x = ox
      row.forEach((key) => {
        const sw = key.w * unit + (key.w - 1) * gap
        slots.push({ ...key, x, y: oy + r * (unit + gap), s: unit, sw })
        x += sw + gap
      })
    })
    return slots
  }

  const applyLube = (x: number, y: number, w: number, h: number, speed: number) => {
    const slots = slotsFor(w, h)
    let hit = false
    const pad = layoutRef.current === 'sixty' ? 14 : 8
    for (const slot of slots) {
      const inside = x >= slot.x - pad && x <= slot.x + slot.sw + pad && y >= slot.y - pad && y <= slot.y + slot.s + pad
      const cx = slot.x + slot.sw / 2
      const cy = slot.y + slot.s / 2
      const reach = Math.max(slot.sw, slot.s) * 0.95
      if (inside || Math.hypot(x - cx, y - cy) < reach) {
        lube.current[slot.id] = Math.min(1, (lube.current[slot.id] ?? 0) + 0.42 + speed * 0.008)
        hit = true
      }
    }
    if (!hit) return
    const pct = Math.round(lubeProgress() * 100)
    setLubePct(pct)
    audioEngine.updateSustain('keycap-lube', Math.min(0.1, 0.03 + speed * 0.003))
    const now = performance.now()
    if (now - lastSound.current > 120) {
      void audioEngine.play('keycap.lube', { velocity: Math.min(1.3, speed / 16) })
      lastSound.current = now
    }
    if (pct >= 92) {
      lubeDone.current = true
      setLubePct(100)
    }
  }

  const onLubeDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    canvasRef.current?.setPointerCapture(e.pointerId)
    void unlockAudio()
    const p = local(e)
    pointer.current = { x: p.x, y: p.y, down: true }
    audioEngine.startSustain('keycap-lube', 'lube')
    applyLube(p.x, p.y, p.w, p.h, 4)
  }

  const onLubeMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointer.current.down) return
    const p = local(e)
    const dx = p.x - pointer.current.x
    const dy = p.y - pointer.current.y
    const speed = Math.hypot(dx, dy)
    const steps = Math.max(1, Math.ceil(speed / 8))
    for (let i = 1; i <= steps; i += 1) {
      applyLube(pointer.current.x + (dx * i) / steps, pointer.current.y + (dy * i) / steps, p.w, p.h, speed)
    }
    pointer.current = { x: p.x, y: p.y, down: true }
  }

  const onLubeUp = () => {
    pointer.current.down = false
    audioEngine.stopSustain('keycap-lube')
    if (lubeDone.current) {
      setStep('build')
      haptic(12)
    }
  }

  const allSwitches = keys.every((key) => switches[key.id])
  const allCaps = keys.every((key) => caps[key.id])

  const placeSwitch = (id: string) => {
    if (switchesRef.current[id]) return
    setSwitches((prev) => ({ ...prev, [id]: true }))
    haptic(10)
    void audioEngine.play('keycap.snap')
  }

  const placeCap = (id: string) => {
    if (!switchesRef.current[id] || capsRef.current[id]) return
    setCaps((prev) => {
      const next = { ...prev, [id]: true }
      if (keys.every((key) => next[key.id])) {
        setStep('type')
        void audioEngine.play('keycap.complete')
        haptic([14, 24, 14])
      }
      return next
    })
    haptic(8)
    void audioEngine.play('keycap.cap')
  }

  const strike = (id: string) => {
    void unlockAudio()
    setPressed((prev) => ({ ...prev, [id]: true }))
    const rid = rippleId.current++
    setRipples((prev) => [...prev, { id: rid, keyId: id }])
    const profileNow = PROFILES.find((p) => p.id === profileRef.current)?.sound ?? 'keycap.thock'
    void audioEngine.play(profileNow, { intensity: 1 })
    haptic(8)
    const up = window.setTimeout(() => {
      setPressed((prev) => ({ ...prev, [id]: false }))
    }, 110)
    const fade = window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== rid))
    }, 380)
    timers.current.push(up, fade)
  }
  const strikeRef = useRef(strike)
  strikeRef.current = strike

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stepRef.current !== 'type' || e.repeat) return
      const match = flatten(currentRows()).find((key) => key.code === e.code)
      if (!match) return
      e.preventDefault()
      strikeRef.current(match.id)
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const match = flatten(currentRows()).find((key) => key.code === e.code)
      if (!match) return
      setPressed((prev) => ({ ...prev, [match.id]: false }))
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  const prompt =
    step === 'lube'
      ? 'Brush lube across the switch slots and stabilizers'
      : step === 'build'
        ? allSwitches
          ? 'Snap a keycap theme onto every switch'
          : 'Tap or drag switches into the frame'
        : 'Tap keys or type on your keyboard'

  const meter = step === 'lube' ? lubePct : step === 'build' ? Math.round(((Object.values(switches).filter(Boolean).length + Object.values(caps).filter(Boolean).length) / (keys.length * 2)) * 100) : 100

  return (
    <GameShell title="Keycap Studio" onReset={reset}>
      <div className="soft-card flex flex-1 flex-col rounded-[28px] p-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-sm font-bold text-cocoa">
          <span className="min-w-0 truncate">{prompt}</span>
          <span>{meter}%</span>
        </div>
        <div className="mb-3 h-3 overflow-hidden rounded-full bg-white/80">
          <div className="meter-fill h-full rounded-full bg-[#9dccb0]" style={{ width: `${meter}%` }} />
        </div>
        <div className="mb-2 flex flex-wrap gap-2 text-xs font-extrabold">
          {(['lube', 'build', 'type'] as KeycapStep[]).map((s) => (
            <span key={s} className={`rounded-full px-2 py-1 ${step === s ? 'bg-[#c9e4d4]' : 'bg-white/70'}`}>
              {s}
            </span>
          ))}
        </div>
        <div className="mb-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setLayout('macro')
              resetBoard('macro')
            }}
            className={`rounded-2xl px-2 py-2 text-sm font-extrabold ${layout === 'macro' ? 'bg-[#d5e4c8]' : 'bg-white/80'}`}
          >
            4x4 macro pad
          </button>
          <button
            type="button"
            onClick={() => {
              setLayout('sixty')
              resetBoard('sixty')
            }}
            className={`rounded-2xl px-2 py-2 text-sm font-extrabold ${layout === 'sixty' ? 'bg-[#d5e4c8]' : 'bg-white/80'}`}
          >
            60% frame
          </button>
        </div>

        <div className={`relative min-h-[240px] flex-1 sm:min-h-[320px] ${step === 'lube' ? '' : 'hidden'}`}>
          <canvas
            ref={canvasRef}
            className="game-stage absolute inset-0 h-full w-full rounded-[22px]"
            onPointerDown={onLubeDown}
            onPointerMove={onLubeMove}
            onPointerUp={onLubeUp}
            onPointerCancel={onLubeUp}
          />
        </div>

        {step !== 'lube' && (
          <div className="flex min-h-[240px] flex-1 flex-col gap-2">
            {step === 'build' && !allSwitches && (
              <button
                type="button"
                className="game-stage rounded-2xl bg-[#f6d3b0] px-3 py-2 text-sm font-extrabold"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  draggingSwitch.current = true
                  void unlockAudio()
                }}
                onPointerMove={(e) => {
                  if (!draggingSwitch.current) return
                  const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
                  const id = target?.dataset.keyId
                  if (id) placeSwitch(id)
                }}
                onPointerUp={() => {
                  draggingSwitch.current = false
                }}
              >
                Switch tray — tap a slot or drag from here
              </button>
            )}
            {step === 'build' && allSwitches && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`rounded-2xl px-2 py-2 text-xs font-extrabold sm:text-sm ${theme === t.id ? 'bg-[#f4c7c3]' : 'bg-white/80'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
            {step === 'type' && (
              <div className="grid grid-cols-3 gap-2">
                {PROFILES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setProfile(p.id)
                      void unlockAudio()
                      void audioEngine.play(p.sound)
                    }}
                    className={`rounded-2xl px-2 py-2 text-sm font-extrabold ${profile === p.id ? 'bg-[#f6d3b0]' : 'bg-white/80'}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
            <div
              className="game-stage flex flex-1 flex-col items-center justify-center gap-1 rounded-[22px] bg-[#8d9a86] p-2 sm:gap-1.5 sm:p-3"
              onPointerDown={() => {
                draggingSwitch.current = true
              }}
              onPointerMove={(e) => {
                if (step !== 'build' || !draggingSwitch.current) return
                const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
                const id = target?.dataset.keyId
                if (!id) return
                if (!allSwitches) placeSwitch(id)
                if (allSwitches) placeCap(id)
              }}
              onPointerUp={() => {
                draggingSwitch.current = false
              }}
            >
              {rows.map((row, ri) => (
                <div key={ri} className={`flex justify-center gap-1 ${layout === 'sixty' ? 'w-full' : ''}`}>
                  {row.map((key) => {
                    const hasSwitch = switches[key.id]
                    const hasCap = caps[key.id]
                    const down = pressed[key.id]
                    return (
                      <button
                        key={key.id}
                        type="button"
                        data-key-id={key.id}
                        onPointerDown={(e) => {
                          e.preventDefault()
                          void unlockAudio()
                          if (step === 'build') {
                            if (!hasSwitch) placeSwitch(key.id)
                            else placeCap(key.id)
                            return
                          }
                          strike(key.id)
                        }}
                        className="relative min-w-0 rounded-md text-[10px] font-extrabold sm:text-xs"
                        style={{
                          flex: layout === 'sixty' ? key.w : undefined,
                          width: layout === 'macro' ? 56 : undefined,
                          height: layout === 'sixty' ? 32 : 56,
                          background: hasCap ? look.cap : hasSwitch ? '#d9dee4' : '#5f6c5b',
                          color: hasCap ? look.legend : '#fffaf5',
                          transform: down ? 'translateY(3px)' : 'translateY(0)',
                          boxShadow: down
                            ? 'inset 0 2px 0 rgba(0,0,0,0.12)'
                            : hasSwitch || hasCap
                              ? '0 3px 0 rgba(70, 80, 68, 0.45)'
                              : 'inset 0 0 0 3px #4e5a4b',
                        }}
                      >
                        {hasCap || step === 'type' ? key.label : hasSwitch ? '●' : ''}
                        {ripples
                          .filter((r) => r.keyId === key.id)
                          .map((r) => (
                            <span
                              key={r.id}
                              className="key-ripple pointer-events-none absolute inset-0 rounded-md border-2 border-white/70"
                            />
                          ))}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
            {step === 'type' && allCaps && (
              <p className="text-center text-xs font-bold text-cocoa">Free-play typing — switch Thocky, Creamy, or Clicky anytime.</p>
            )}
          </div>
        )}
      </div>
    </GameShell>
  )
}
