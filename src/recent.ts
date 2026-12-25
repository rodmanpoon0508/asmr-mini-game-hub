import type { GameId } from './types/game'

const STORAGE_KEY = 'asmr-recent'
const MAX_RECENT = 6

export function readRecent(): GameId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is GameId => typeof id === 'string')
  } catch {
    return []
  }
}

export function recordRecent(id: GameId) {
  const next = [id, ...readRecent().filter((item) => item !== id)].slice(0, MAX_RECENT)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}
