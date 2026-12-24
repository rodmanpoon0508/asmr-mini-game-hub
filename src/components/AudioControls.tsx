import { useSettings } from '../context/SettingsContext'

export function AudioControls({ compact = false }: { compact?: boolean }) {
  const { muted, volume, haptics, toggleMute, setVolume, toggleHaptics, unlockAudio } = useSettings()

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
