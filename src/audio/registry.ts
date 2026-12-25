import type { SampleHook, SoundId } from '../types/audio'

/**
 * Optional studio-clip slots. If a file exists at the URL, the engine plays it.
 * Missing files fall back to procedural Web Audio synthesis.
 *
 * Swap in recorded ASMR by dropping files at these public paths:
 *   public/audio/<game>/<name>.mp3  (or .wav)
 */
export const SAMPLE_HOOKS: SampleHook[] = [
  { id: 'ui.tap', url: '/audio/ui/tap.mp3' },
  { id: 'mukbang.crunch', url: '/audio/mukbang/crunch.mp3' },
  { id: 'mukbang.slurp', url: '/audio/mukbang/slurp.mp3' },
  { id: 'mukbang.sip', url: '/audio/mukbang/sip.mp3' },
  { id: 'mukbang.macaron', url: '/audio/mukbang/macaron.mp3' },
  { id: 'mukbang.chew', url: '/audio/mukbang/chew.mp3' },
  { id: 'mukbang.happy', url: '/audio/mukbang/happy.mp3' },
  { id: 'hoof.brush', url: '/audio/hoof/brush.mp3' },
  { id: 'hoof.file', url: '/audio/hoof/file.mp3' },
  { id: 'hoof.snap', url: '/audio/hoof/snap.mp3' },
  { id: 'hoof.hammer', url: '/audio/hoof/hammer.mp3' },
  { id: 'hoof.clink', url: '/audio/hoof/clink.mp3' },
  { id: 'hoof.complete', url: '/audio/hoof/complete.mp3' },
  { id: 'squish.press', url: '/audio/squish/press.mp3' },
  { id: 'squish.stretch', url: '/audio/squish/stretch.mp3' },
  { id: 'squish.release', url: '/audio/squish/release.mp3' },
  { id: 'ear.swab', url: '/audio/ear/swab.mp3' },
  { id: 'ear.brush', url: '/audio/ear/brush.mp3' },
  { id: 'ear.pick', url: '/audio/ear/pick.mp3' },
  { id: 'ear.calm', url: '/audio/ear/calm.mp3' },
  { id: 'ear.complete', url: '/audio/ear/complete.mp3' },
  { id: 'soap.scrape', url: '/audio/soap/scrape.mp3' },
  { id: 'soap.cut', url: '/audio/soap/cut.mp3' },
  { id: 'soap.clatter', url: '/audio/soap/clatter.mp3' },
  { id: 'soap.complete', url: '/audio/soap/complete.mp3' },
  { id: 'keycap.lube', url: '/audio/keycap/lube.mp3' },
  { id: 'keycap.snap', url: '/audio/keycap/snap.mp3' },
  { id: 'keycap.cap', url: '/audio/keycap/cap.mp3' },
  { id: 'keycap.thock', url: '/audio/keycap/thock.mp3' },
  { id: 'keycap.creamy', url: '/audio/keycap/creamy.mp3' },
  { id: 'keycap.clicky', url: '/audio/keycap/clicky.mp3' },
  { id: 'keycap.complete', url: '/audio/keycap/complete.mp3' },
]

export const SAMPLE_HOOK_MAP: Record<SoundId, string> = SAMPLE_HOOKS.reduce(
  (acc, hook) => {
    acc[hook.id] = hook.url
    return acc
  },
  {} as Record<SoundId, string>,
)
