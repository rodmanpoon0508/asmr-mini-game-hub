import { useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { audioEngine } from '../audio/engine'
import { useSettings } from '../context/SettingsContext'
import { gameByPath } from '../games/catalog'
import { recordRecent } from '../recent'

type Props = {
  title: string
  onReset: () => void
  children: ReactNode
}

export function GameShell({ title, onReset, children }: Props) {
  const { unlockAudio, haptic } = useSettings()
  const location = useLocation()

  useEffect(() => {
    const game = gameByPath(location.pathname)
    if (game) recordRecent(game.id)
  }, [location.pathname])

  return (
    <div
      className="game-screen linen-screen safe-screen"
      onPointerDown={() => {
        void unlockAudio()
      }}
    >
      <header className="game-nav">
        <Link
          to="/games"
          onClick={() => {
            audioEngine.stopAllSustains()
            haptic(8)
          }}
          className="game-back"
          aria-label="Back to Hub"
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1>{title}</h1>
        <button
          type="button"
          className="game-reset"
          onClick={() => {
            void unlockAudio()
            audioEngine.stopAllSustains()
            haptic(10)
            onReset()
          }}
        >
          Reset
        </button>
      </header>
      <main className="game-main">{children}</main>
    </div>
  )
}
