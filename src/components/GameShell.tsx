import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { audioEngine } from '../audio/engine'
import { useSettings } from '../context/SettingsContext'
import { AudioControls } from './AudioControls'

type Props = {
  title: string
  onReset: () => void
  children: ReactNode
}

export function GameShell({ title, onReset, children }: Props) {
  const { unlockAudio, haptic } = useSettings()

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-3 pb-4 pt-3 sm:px-5">
      <header className="soft-card mb-3 flex flex-col gap-2 rounded-3xl px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/"
            onClick={() => {
              audioEngine.stopAllSustains()
              haptic(8)
            }}
            className="shrink-0 whitespace-nowrap rounded-full bg-white/90 px-3 py-2 text-sm font-extrabold text-ink"
          >
            Back to Games
          </Link>
          <h1 className="font-display text-lg font-bold sm:hidden">{title}</h1>
        </div>
        <h1 className="hidden font-display text-2xl font-bold sm:block">{title}</h1>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              void unlockAudio()
              audioEngine.stopAllSustains()
              haptic(10)
              onReset()
            }}
            className="shrink-0 rounded-full bg-[#f6d3b0] px-3 py-2 text-sm font-extrabold"
          >
            Reset
          </button>
          <AudioControls compact />
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
    </div>
  )
}
