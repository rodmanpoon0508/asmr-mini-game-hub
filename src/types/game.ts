export type GameId = 'mukbang' | 'hoof-shoe' | 'squish-lab' | 'ear-spa'

export type GameMeta = {
  id: GameId
  path: string
  title: string
  tag: string
  accent: string
}

export type FaceMood = 'idle' | 'anticipation' | 'chewing' | 'happy'

export type FoodKind = 'chicken' | 'ramen' | 'boba' | 'macaron'

export type SquishKind = 'mochi-cat' | 'cloud-bread' | 'stress-cube' | 'jelly-bear'

export type EarTool = 'swab' | 'feather' | 'pick'

export type HoofStep = 'brush' | 'file' | 'shoe' | 'hammer' | 'done'
