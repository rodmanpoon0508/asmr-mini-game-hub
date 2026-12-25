import { Link } from 'react-router-dom'
import { audioEngine } from '../audio/engine'
import { useSettings } from '../context/SettingsContext'
import type { GameMeta } from '../types/game'
import { AudioControls } from './AudioControls'
import {
  EarPreview,
  HoofPreview,
  KeycapPreview,
  MukbangPreview,
  SoapPreview,
  SquishPreview,
} from './illustrations'

const GAMES: Array<GameMeta & { Preview: typeof MukbangPreview }> = [
  {
    id: 'mukbang',
    path: '/mukbang',
    title: 'Mukbang Feed',
    tag: 'Crunch • Chewing • Sips',
    accent: '#f6d3b0',
    Preview: MukbangPreview,
  },
  {
    id: 'hoof-shoe',
    path: '/hoof-shoe',
    title: 'Hoof & Shoe',
    tag: 'Brush • File • Hammer',
    accent: '#c9e4d4',
    Preview: HoofPreview,
  },
  {
    id: 'squish-lab',
    path: '/squish-lab',
    title: 'Squish Lab',
    tag: 'Press • Stretch • Rebound',
    accent: '#d9c8ef',
    Preview: SquishPreview,
  },
  {
    id: 'ear-spa',
    path: '/ear-spa',
    title: 'Ear Spa',
    tag: 'Swab • Feather • Calm',
    accent: '#cfe8df',
    Preview: EarPreview,
  },
  {
    id: 'soap-slice',
    path: '/soap-slice',
    title: 'Soap Slice',
    tag: 'Scrape • Crunch • Tumble',
    accent: '#f3d7c4',
    Preview: SoapPreview,
  },
  {
    id: 'keycap-studio',
    path: '/keycap-studio',
    title: 'Keycap Studio',
    tag: 'Thock • Clack • Brush',
    accent: '#d5e4c8',
    Preview: KeycapPreview,
  },
]

export function Hub() {
  const { unlockAudio, haptic } = useSettings()

  return (
    <div
      className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-4 pb-8 pt-4"
      onPointerDown={() => {
        void unlockAudio()
      }}
    >
      <header className="soft-card mb-5 flex flex-col gap-3 rounded-[28px] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cocoa">Cozy mini-games</p>
          <h1 className="font-display text-4xl font-bold">ASMR</h1>
        </div>
        <AudioControls />
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {GAMES.map((game) => (
          <Link
            key={game.id}
            to={game.path}
            onClick={() => {
              void unlockAudio()
              void audioEngine.play('ui.tap')
              haptic(10)
            }}
            className="soft-card group flex flex-col overflow-hidden rounded-[28px] p-3 transition hover:-translate-y-0.5"
          >
            <div className="h-36 overflow-hidden rounded-[22px]" style={{ background: game.accent }}>
              <game.Preview />
            </div>
            <div className="flex items-end justify-between gap-3 px-2 pb-1 pt-3">
              <div>
                <h2 className="font-display text-2xl font-bold">{game.title}</h2>
                <p className="text-sm font-bold text-cocoa">{game.tag}</p>
              </div>
              <span className="rounded-full bg-[#f4c7c3] px-4 py-2 text-sm font-extrabold">Play</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
