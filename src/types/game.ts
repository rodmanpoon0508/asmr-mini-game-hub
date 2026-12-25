export type GameId = 'mukbang' | 'hoof-shoe' | 'squish-lab' | 'ear-spa' | 'soap-slice' | 'keycap-studio'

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

export type SoapKind = 'pastel-swirl' | 'honeycomb' | 'mint-glycerin' | 'lavender-marble'

export type SoapTool = 'box-cutter' | 'wavy-blade' | 'scoop'

export type KeycapStep = 'lube' | 'build' | 'type'

export type KeycapLayout = 'macro' | 'sixty'

export type KeycapTheme = 'matcha' | 'pudding' | 'retro-cream' | 'pastel-pink'

export type KeycapProfile = 'thocky' | 'creamy' | 'clicky'
