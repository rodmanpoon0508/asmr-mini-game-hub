import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { audioEngine } from '../../audio/engine'
import { GameShell } from '../../components/GameShell'
import { useSettings } from '../../context/SettingsContext'
import type { FaceMood, FoodKind } from '../../types/game'

type Food = {
  id: string
  kind: FoodKind
  label: string
  color: string
}

type Particle = { id: number; x: number; y: number; color: string }

const FOODS: Food[] = [
  { id: 'chicken', kind: 'chicken', label: 'Fried chicken', color: '#e0a14a' },
  { id: 'ramen', kind: 'ramen', label: 'Ramen', color: '#f0d48a' },
  { id: 'boba', kind: 'boba', label: 'Boba', color: '#c9a27a' },
  { id: 'macaron', kind: 'macaron', label: 'Macarons', color: '#f3b6c8' },
]

function soundFor(kind: FoodKind) {
  if (kind === 'chicken') return 'mukbang.crunch' as const
  if (kind === 'ramen') return 'mukbang.slurp' as const
  if (kind === 'boba') return 'mukbang.sip' as const
  return 'mukbang.macaron' as const
}

function FoodThumb({ kind, color }: { kind: FoodKind; color: string }) {
  return (
    <svg viewBox="0 0 80 40" className="mb-2 h-10 w-full" aria-hidden>
      {kind === 'chicken' && (
        <>
          <ellipse cx="40" cy="22" rx="22" ry="12" fill={color} />
          <ellipse cx="28" cy="18" rx="8" ry="6" fill="#f0c27a" />
        </>
      )}
      {kind === 'ramen' && (
        <>
          <ellipse cx="40" cy="24" rx="24" ry="10" fill="#f4e2b0" />
          <path d="M22 20c8 8 28 8 36 0" fill="none" stroke={color} strokeWidth="4" />
        </>
      )}
      {kind === 'boba' && (
        <>
          <rect x="28" y="6" width="24" height="28" rx="8" fill={color} />
          <circle cx="36" cy="26" r="3" fill="#5a3a28" />
          <circle cx="44" cy="28" r="3" fill="#5a3a28" />
        </>
      )}
      {kind === 'macaron' && (
        <>
          <ellipse cx="40" cy="16" rx="16" ry="7" fill={color} />
          <rect x="24" y="16" width="32" height="6" fill="#fff4ea" />
          <ellipse cx="40" cy="24" rx="16" ry="7" fill={color} />
        </>
      )}
    </svg>
  )
}

export function MukbangFeed() {
  const { unlockAudio, haptic } = useSettings()
  const mouthRef = useRef<HTMLDivElement>(null)
  const [mood, setMood] = useState<FaceMood>('idle')
  const [satisfaction, setSatisfaction] = useState(0)
  const [bites, setBites] = useState(0)
  const [drag, setDrag] = useState<{ food: Food; x: number; y: number } | null>(null)
  const [selected, setSelected] = useState<Food | null>(null)
  const [particles, setParticles] = useState<Particle[]>([])
  const chewTimer = useRef<number | null>(null)
  const particleId = useRef(0)

  const reset = () => {
    setMood('idle')
    setSatisfaction(0)
    setBites(0)
    setDrag(null)
    setSelected(null)
    setParticles([])
    if (chewTimer.current) window.clearInterval(chewTimer.current)
  }

  useEffect(() => () => {
    if (chewTimer.current) window.clearInterval(chewTimer.current)
  }, [])

  const spawnCrumbs = (x: number, y: number, color: string) => {
    const next: Particle[] = Array.from({ length: 8 }, () => ({
      id: particleId.current++,
      x: x + (Math.random() * 40 - 20),
      y: y + (Math.random() * 24 - 8),
      color,
    }))
    setParticles((prev) => [...prev, ...next])
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !next.some((n) => n.id === p.id)))
    }, 700)
  }

  const feed = async (food: Food, clientX: number, clientY: number) => {
    await unlockAudio()
    haptic([10, 20, 10])
    setMood('anticipation')
    window.setTimeout(() => {
      setMood('chewing')
      void audioEngine.play(soundFor(food.kind), { intensity: 1 })
      spawnCrumbs(clientX, clientY, food.color)
      let chews = 0
      if (chewTimer.current) window.clearInterval(chewTimer.current)
      chewTimer.current = window.setInterval(() => {
        chews += 1
        void audioEngine.play('mukbang.chew', { intensity: 0.7 })
        if (chews >= 4 && chewTimer.current) {
          window.clearInterval(chewTimer.current)
          chewTimer.current = null
          setMood('happy')
          void audioEngine.play('mukbang.happy', { intensity: 0.8 })
          setSatisfaction((s) => Math.min(100, s + 25))
          setBites((b) => b + 1)
          window.setTimeout(() => setMood('idle'), 900)
        }
      }, 280)
    }, 280)
  }

  const hitMouth = (x: number, y: number) => {
    const box = mouthRef.current?.getBoundingClientRect()
    if (!box) return false
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
  }

  const onTrayPointerDown = (food: Food, e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setSelected(food)
    setDrag({ food, x: e.clientX, y: e.clientY })
    setMood('anticipation')
    void unlockAudio()
  }

  const onTrayPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    setDrag({ ...drag, x: e.clientX, y: e.clientY })
    setMood(hitMouth(e.clientX, e.clientY) ? 'anticipation' : 'idle')
  }

  const onTrayPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (drag && hitMouth(e.clientX, e.clientY) && mood !== 'chewing') {
      void feed(drag.food, e.clientX, e.clientY)
    } else if (mood !== 'chewing') {
      setMood('idle')
    }
    setDrag(null)
  }

  const mouthOpen = mood === 'anticipation' || mood === 'chewing'
  const happy = mood === 'happy'

  return (
    <GameShell title="Mukbang Feed" onReset={reset}>
      <div className="soft-card game-stage relative flex flex-1 flex-col overflow-hidden rounded-[28px] p-4">
        <div className="mb-3 flex items-center justify-between text-sm font-bold text-cocoa">
          <span>Satisfaction</span>
          <span>
            {satisfaction}% · {bites} bites
          </span>
        </div>
        <div className="mb-4 h-3 overflow-hidden rounded-full bg-white/80">
          <div className="meter-fill h-full rounded-full bg-[#f0a3a8]" style={{ width: `${satisfaction}%` }} />
        </div>

        <div className="relative flex flex-1 items-center justify-center">
          <div
            ref={mouthRef}
            className="relative h-56 w-56 sm:h-64 sm:w-64"
            onPointerUp={(e) => {
              if (selected && mood !== 'chewing') {
                void feed(selected, e.clientX, e.clientY)
                setSelected(null)
              }
            }}
          >
            <svg viewBox="0 0 220 220" className="h-full w-full">
              <ellipse cx="110" cy="118" rx="78" ry="72" fill="#f6cbb3" />
              <ellipse cx="78" cy="108" rx="8" ry={happy ? 3 : 8} fill="#4a3f45" />
              <ellipse cx="142" cy="108" rx="8" ry={happy ? 3 : 8} fill="#4a3f45" />
              <ellipse cx="70" cy="128" rx="12" ry="7" fill="#f0a8a0" opacity="0.7" />
              <ellipse cx="150" cy="128" rx="12" ry="7" fill="#f0a8a0" opacity="0.7" />
              <ellipse
                cx="110"
                cy="150"
                rx={mouthOpen ? 22 : 16}
                ry={mood === 'chewing' ? 10 : mouthOpen ? 18 : 8}
                fill="#c45d6a"
              />
              {mouthOpen && <ellipse cx="110" cy="152" rx="12" ry="8" fill="#7a3140" />}
              {happy && (
                <path d="M92 148c10 12 26 12 36 0" fill="none" stroke="#c45d6a" strokeWidth="5" strokeLinecap="round" />
              )}
            </svg>
            <p className="absolute inset-x-0 -bottom-1 text-center text-sm font-bold capitalize text-cocoa">{mood}</p>
          </div>
          {particles.map((p) => (
            <span
              key={p.id}
              className="pointer-events-none absolute h-2 w-2 rounded-full"
              style={{ left: p.x, top: p.y, background: p.color, position: 'fixed' }}
            />
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {FOODS.map((food) => (
            <button
              key={food.id}
              type="button"
              className="game-stage rounded-2xl bg-white/90 px-3 py-3 text-left shadow-sm"
              onPointerDown={(e) => onTrayPointerDown(food, e)}
              onPointerMove={onTrayPointerMove}
              onPointerUp={onTrayPointerUp}
            >
              <FoodThumb kind={food.kind} color={food.color} />
              <span className="text-sm font-extrabold">{food.label}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs font-bold text-cocoa">Drag food to the mouth, or tap a snack then tap the face.</p>
      </div>
      {drag && (
        <div
          className="pointer-events-none fixed z-20 h-12 w-12 rounded-2xl shadow-lg"
          style={{ left: drag.x - 24, top: drag.y - 24, background: drag.food.color }}
        />
      )}
    </GameShell>
  )
}
