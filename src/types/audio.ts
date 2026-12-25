export type SoundId =
  | 'ui.tap'
  | 'mukbang.crunch'
  | 'mukbang.slurp'
  | 'mukbang.sip'
  | 'mukbang.macaron'
  | 'mukbang.chew'
  | 'mukbang.happy'
  | 'hoof.brush'
  | 'hoof.file'
  | 'hoof.snap'
  | 'hoof.hammer'
  | 'hoof.clink'
  | 'hoof.complete'
  | 'squish.press'
  | 'squish.stretch'
  | 'squish.release'
  | 'ear.swab'
  | 'ear.brush'
  | 'ear.pick'
  | 'ear.calm'
  | 'ear.complete'
  | 'soap.scrape'
  | 'soap.cut'
  | 'soap.clatter'
  | 'soap.complete'
  | 'keycap.lube'
  | 'keycap.snap'
  | 'keycap.cap'
  | 'keycap.thock'
  | 'keycap.creamy'
  | 'keycap.clicky'
  | 'keycap.complete'

export type PlayOptions = {
  intensity?: number
  velocity?: number
}

export type SampleHook = {
  id: SoundId
  /** Drop a studio clip here, e.g. /audio/mukbang/crunch.mp3 */
  url: string
}
