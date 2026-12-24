import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { audioEngine } from '../audio/engine'
import { pulseHaptics } from '../hooks/useHaptics'

type Settings = {
  muted: boolean
  volume: number
  haptics: boolean
  unlocked: boolean
  setMuted: (muted: boolean) => void
  setVolume: (volume: number) => void
  setHaptics: (haptics: boolean) => void
  toggleMute: () => void
  toggleHaptics: () => void
  unlockAudio: () => Promise<void>
  haptic: (pattern?: number | number[]) => void
}

const SettingsContext = createContext<Settings | null>(null)

const STORAGE_KEY = 'asmr-settings'

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { muted: false, volume: 0.8, haptics: true }
    const parsed = JSON.parse(raw) as { muted?: boolean; volume?: number; haptics?: boolean }
    return {
      muted: Boolean(parsed.muted),
      volume: typeof parsed.volume === 'number' ? parsed.volume : 0.8,
      haptics: parsed.haptics !== false,
    }
  } catch {
    return { muted: false, volume: 0.8, haptics: true }
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const stored = readStored()
  const [muted, setMutedState] = useState(stored.muted)
  const [volume, setVolumeState] = useState(stored.volume)
  const [haptics, setHapticsState] = useState(stored.haptics)
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    audioEngine.setMuted(muted)
    audioEngine.setVolume(volume)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ muted, volume, haptics }))
  }, [muted, volume, haptics])

  const unlockAudio = useCallback(async () => {
    const ok = await audioEngine.unlock()
    setUnlocked(ok)
  }, [])

  const setMuted = useCallback((next: boolean) => setMutedState(next), [])
  const setVolume = useCallback((next: number) => setVolumeState(next), [])
  const setHaptics = useCallback((next: boolean) => setHapticsState(next), [])

  const value = useMemo<Settings>(
    () => ({
      muted,
      volume,
      haptics,
      unlocked,
      setMuted,
      setVolume,
      setHaptics,
      toggleMute: () => setMutedState((m) => !m),
      toggleHaptics: () => setHapticsState((h) => !h),
      unlockAudio,
      haptic: (pattern = 12) => pulseHaptics(haptics, pattern),
    }),
    [muted, volume, haptics, unlocked, setMuted, setVolume, setHaptics, unlockAudio],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
