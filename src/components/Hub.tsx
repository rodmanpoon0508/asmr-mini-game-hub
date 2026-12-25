import { Link } from 'react-router-dom'
import { audioEngine } from '../audio/engine'
import { useSettings } from '../context/SettingsContext'
import type { GameMeta } from '../types/game'
import { AudioControls } from './AudioControls'
import mukbangArt from '../assets/cards/mukbang.jpg'
import hoofArt from '../assets/cards/hoof-shoe.jpg'
import squishArt from '../assets/cards/squish-lab.jpg'
import earArt from '../assets/cards/ear-spa.jpg'
import soapArt from '../assets/cards/soap-slice.jpg'
import keycapArt from '../assets/cards/keycap-studio.jpg'

const GAMES: Array<GameMeta & { art: string; sensory: string }> = [
  {
    id: 'mukbang',
    path: '/mukbang',
    title: 'Mukbang Feed',
    tag: 'Crunch • Chewing • Sips',
    accent: '#f6d3b0',
    art: mukbangArt,
    sensory: 'CRUNCH • CHEWING',
  },
  {
    id: 'hoof-shoe',
    path: '/hoof-shoe',
    title: 'Hoof & Shoe',
    tag: 'Brush • File • Hammer',
    accent: '#c9e4d4',
    art: hoofArt,
    sensory: 'METALLIC CLINK',
  },
  {
    id: 'squish-lab',
    path: '/squish-lab',
    title: 'Squish Lab',
    tag: 'Press • Stretch • Rebound',
    accent: '#d9c8ef',
    art: squishArt,
    sensory: 'SOFT SQUEEZE',
  },
  {
    id: 'ear-spa',
    path: '/ear-spa',
    title: 'Ear Spa',
    tag: 'Swab • Feather • Calm',
    accent: '#cfe8df',
    art: earArt,
    sensory: 'GENTLE SCRAPE',
  },
  {
    id: 'soap-slice',
    path: '/soap-slice',
    title: 'Soap Slice',
    tag: 'Scrape • Crunch • Tumble',
    accent: '#f3d7c4',
    art: soapArt,
    sensory: 'CRISP CUTS',
  },
  {
    id: 'keycap-studio',
    path: '/keycap-studio',
    title: 'Keycap Studio',
    tag: 'Thock • Clack • Brush',
    accent: '#d5e4c8',
    art: keycapArt,
    sensory: 'DEEP THOCKS',
  },
]

export function Hub() {
  const { unlockAudio, haptic } = useSettings()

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
        <AudioControls variant="hub" />
      </header>

      <div className="hub-grid">
        {GAMES.map((game) => (
          <Link
            key={game.id}
            to={game.path}
            onClick={() => {
              void unlockAudio()
              void audioEngine.play('ui.tap')
              haptic(10)
            }}
            className="hub-card"
          >
            <img src={game.art} alt="" />
            <div className="hub-card-scrim">
              <h2>{game.title}</h2>
              <span className="hub-card-pill">{game.sensory}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
