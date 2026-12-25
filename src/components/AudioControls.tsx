import { useEffect, useId, useRef, useState } from 'react'
import { useSettings } from '../context/SettingsContext'

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="hub-icon" aria-hidden>
      <path
        d="M4.5 9.5h3.2L12 6.2v11.6L7.7 14.5H4.5A1.5 1.5 0 0 1 3 13V11a1.5 1.5 0 0 1 1.5-1.5Z"
        fill="currentColor"
      />
      {muted ? (
        <path d="M16 9.2 20.2 14.8M20.2 9.2 16 14.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <>
          <path d="M15.2 9.2c1.1.9 1.1 4.7 0 5.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M17.6 7.4c2.1 1.7 2.1 7.5 0 9.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

function HapticsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="hub-icon" aria-hidden>
      <path d="M5 10.5v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.2 8v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 5.5v13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15.8 8v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 10.5v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function AudioControls({
  compact = false,
  variant = 'default',
}: {
  compact?: boolean
  variant?: 'default' | 'hub'
}) {
  const { muted, volume, haptics, toggleMute, setVolume, toggleHaptics, unlockAudio } = useSettings()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const popoverId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', onPointer)
    return () => window.removeEventListener('pointerdown', onPointer)
  }, [open])

  if (variant === 'hub') {
    return (
      <div
        ref={wrapRef}
        className="hub-controls"
        onPointerDown={() => {
          void unlockAudio()
        }}
      >
        <div className="hub-sound-wrap">
          <button
            type="button"
            className={`hub-pill ${muted ? 'is-off' : ''}`}
            aria-expanded={open}
            aria-controls={popoverId}
            aria-label={open ? 'Close volume controls' : 'Open volume controls'}
            onClick={() => setOpen((value) => !value)}
          >
            <SoundIcon muted={muted} />
          </button>
          {open && (
            <div id={popoverId} className="hub-volume-pop" role="dialog" aria-label="Volume">
              <button
                type="button"
                className="hub-mute-btn"
                onClick={toggleMute}
                aria-pressed={muted}
              >
                {muted ? 'Unmute' : 'Mute'}
              </button>
              <label className="hub-volume-label">
                Vol
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Volume"
                />
              </label>
            </div>
          )}
        </div>
        <button
          type="button"
          className={`hub-pill ${haptics ? '' : 'is-off'}`}
          onClick={toggleHaptics}
          aria-pressed={haptics}
          aria-label={haptics ? 'Turn haptics off' : 'Turn haptics on'}
        >
          <HapticsIcon />
        </button>
      </div>
    )
  }

  return (
    <div
      className={`flex min-w-0 items-center gap-2 ${compact ? 'shrink' : 'flex-wrap justify-end'}`}
      onPointerDown={() => {
        void unlockAudio()
      }}
    >
      <button
        type="button"
        onClick={toggleMute}
        className="shrink-0 whitespace-nowrap rounded-full bg-white/80 px-3 py-2 text-sm font-bold text-ink shadow-sm"
        aria-pressed={muted}
        aria-label={muted ? 'Unmute ASMR sounds' : 'Mute ASMR sounds'}
      >
        {muted ? 'Muted' : 'Sound on'}
      </button>
      {!compact && (
        <label className="flex min-w-[120px] items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-xs font-bold text-cocoa shadow-sm">
          Vol
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-20 accent-[#c97b84]"
            aria-label="Volume"
          />
        </label>
      )}
      <button
        type="button"
        onClick={toggleHaptics}
        className={`shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm font-bold shadow-sm ${
          haptics ? 'bg-[#d9c8ef] text-ink' : 'bg-white/80 text-cocoa'
        }`}
        aria-pressed={haptics}
        aria-label={haptics ? 'Turn haptics off' : 'Turn haptics on'}
      >
        {haptics ? 'Haptics' : 'No buzz'}
      </button>
    </div>
  )
}
