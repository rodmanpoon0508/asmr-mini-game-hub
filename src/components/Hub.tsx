import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { audioEngine } from '../audio/engine'
import { useSettings } from '../context/SettingsContext'
import { GAMES } from '../games/catalog'
import { readRecent } from '../recent'

type Tab = 'games' | 'sound' | 'recent'

function GamesIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor" />
      <rect x="13" y="4" width="7" height="7" rx="2" fill="currentColor" />
      <rect x="4" y="13" width="7" height="7" rx="2" fill="currentColor" />
      <rect x="13" y="13" width="7" height="7" rx="2" fill="currentColor" />
    </svg>
  )
}

function SoundTabIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M4.5 9.5h3.2L12 6.2v11.6L7.7 14.5H4.5A1.5 1.5 0 0 1 3 13V11a1.5 1.5 0 0 1 1.5-1.5Z" fill="currentColor" />
      <path d="M15.4 9.1c1.2 1 1.2 4.8 0 5.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M17.8 7.2c2.2 1.8 2.2 7.8 0 9.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function RecentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="7.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 8.2V12l2.6 1.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function Hub() {
  const { unlockAudio, haptic, muted, volume, haptics, toggleMute, setVolume, toggleHaptics } = useSettings()
  const [tab, setTab] = useState<Tab>('games')
  const recent = useMemo(() => {
    const ids = readRecent()
    return ids.map((id) => GAMES.find((game) => game.id === id)).filter((game) => game != null)
  }, [tab])

  const openGame = () => {
    void unlockAudio()
    void audioEngine.play('ui.tap')
    haptic(10)
  }

  return (
    <div
      className="hub-screen linen-screen safe-screen"
      onPointerDown={() => {
        void unlockAudio()
      }}
    >
      <header className="hub-header">
        <div className="hub-brand">
          <h1>ASMR</h1>
          <span>MINI-GAMES</span>
        </div>
      </header>

      <div className="hub-body">
        {tab === 'games' && (
          <div className="hub-grid">
            {GAMES.map((game) => (
              <Link key={game.id} to={game.path} onClick={openGame} className="hub-card">
                <img src={game.art} alt="" />
                <div className="hub-card-scrim">
                  <h2>{game.title}</h2>
                  <span className="hub-card-pill">{game.sensory}</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {tab === 'sound' && (
          <section className="hub-panel" aria-label="Sound and haptics">
            <h2>Sound</h2>
            <button type="button" className="hub-row" onClick={toggleMute} aria-pressed={muted}>
              <span>{muted ? 'Muted' : 'Sound on'}</span>
              <span className="hub-row-value">{muted ? 'Off' : 'On'}</span>
            </button>
            <label className="hub-row hub-row-stack">
              <span>Volume</span>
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
            <button type="button" className="hub-row" onClick={toggleHaptics} aria-pressed={haptics}>
              <span>Haptics</span>
              <span className="hub-row-value">{haptics ? 'On' : 'Off'}</span>
            </button>
          </section>
        )}

        {tab === 'recent' && (
          <section className="hub-panel" aria-label="Recently played">
            <h2>Recent</h2>
            {recent.length === 0 ? (
              <p className="hub-empty">Play a game and it will show up here.</p>
            ) : (
              <div className="recent-list">
                {recent.map((game) => (
                  <Link key={game.id} to={game.path} onClick={openGame} className="recent-item">
                    <img src={game.art} alt="" />
                    <span>
                      <strong>{game.title}</strong>
                      <em>{game.sensory}</em>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <nav className="tab-bar" aria-label="Hub">
        <button type="button" className={tab === 'games' ? 'is-active' : ''} onClick={() => setTab('games')} aria-current={tab === 'games' ? 'page' : undefined}>
          <GamesIcon />
          Games
        </button>
        <button type="button" className={tab === 'sound' ? 'is-active' : ''} onClick={() => setTab('sound')} aria-current={tab === 'sound' ? 'page' : undefined}>
          <SoundTabIcon />
          Sound
        </button>
        <button type="button" className={tab === 'recent' ? 'is-active' : ''} onClick={() => setTab('recent')} aria-current={tab === 'recent' ? 'page' : undefined}>
          <RecentIcon />
          Recent
        </button>
      </nav>
    </div>
  )
}
