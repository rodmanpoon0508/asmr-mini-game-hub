import type { PlayOptions, SoundId } from '../types/audio'

function envGain(
  ctx: AudioContext,
  dest: AudioNode,
  peak: number,
  attack: number,
  hold: number,
  release: number,
) {
  const g = ctx.createGain()
  const now = ctx.currentTime
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), now + attack)
  g.gain.setValueAtTime(Math.max(peak, 0.0002), now + attack + hold)
  g.gain.exponentialRampToValueAtTime(0.0001, now + attack + hold + release)
  g.connect(dest)
  return g
}

function noiseBuffer(ctx: AudioContext, seconds: number) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds))
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1
  }
  return buffer
}

function playNoise(
  ctx: AudioContext,
  dest: AudioNode,
  opts: {
    duration: number
    peak: number
    type: BiquadFilterType
    freq: number
    q?: number
    attack?: number
  },
) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, opts.duration + 0.05)
  const filter = ctx.createBiquadFilter()
  filter.type = opts.type
  filter.frequency.value = opts.freq
  filter.Q.value = opts.q ?? 0.8
  const g = envGain(ctx, dest, opts.peak, opts.attack ?? 0.008, opts.duration * 0.35, opts.duration * 0.6)
  src.connect(filter)
  filter.connect(g)
  src.start()
  src.stop(ctx.currentTime + opts.duration + 0.08)
}

function playTone(
  ctx: AudioContext,
  dest: AudioNode,
  opts: {
    freq: number
    duration: number
    peak: number
    type?: OscillatorType
    slide?: number
  },
) {
  const osc = ctx.createOscillator()
  osc.type = opts.type ?? 'sine'
  const now = ctx.currentTime
  osc.frequency.setValueAtTime(opts.freq, now)
  if (opts.slide) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.slide), now + opts.duration)
  }
  const g = envGain(ctx, dest, opts.peak, 0.01, opts.duration * 0.25, opts.duration * 0.7)
  osc.connect(g)
  osc.start()
  osc.stop(now + opts.duration + 0.05)
}

export function synthesize(ctx: AudioContext, dest: AudioNode, id: SoundId, options: PlayOptions = {}) {
  const intensity = Math.min(1.4, Math.max(0.15, options.intensity ?? 0.8))
  const velocity = Math.min(1.6, Math.max(0.1, options.velocity ?? 0.7))

  switch (id) {
    case 'ui.tap':
      playTone(ctx, dest, { freq: 620, duration: 0.08, peak: 0.08 * intensity, type: 'triangle' })
      break
    case 'mukbang.crunch':
      playNoise(ctx, dest, { duration: 0.16, peak: 0.28 * intensity, type: 'highpass', freq: 1800, q: 0.7 })
      playNoise(ctx, dest, { duration: 0.09, peak: 0.18 * intensity, type: 'bandpass', freq: 3200, q: 1.4 })
      playTone(ctx, dest, { freq: 180, duration: 0.07, peak: 0.06 * intensity, type: 'square' })
      break
    case 'mukbang.slurp':
      playNoise(ctx, dest, { duration: 0.42, peak: 0.2 * intensity, type: 'bandpass', freq: 700, q: 2.2, attack: 0.04 })
      playTone(ctx, dest, { freq: 240, duration: 0.38, peak: 0.07 * intensity, slide: 140, type: 'sawtooth' })
      break
    case 'mukbang.sip':
      playNoise(ctx, dest, { duration: 0.28, peak: 0.12 * intensity, type: 'bandpass', freq: 1400, q: 1.6, attack: 0.03 })
      playTone(ctx, dest, { freq: 520, duration: 0.18, peak: 0.05 * intensity, slide: 380 })
      break
    case 'mukbang.macaron':
      playNoise(ctx, dest, { duration: 0.12, peak: 0.16 * intensity, type: 'highpass', freq: 2400 })
      playTone(ctx, dest, { freq: 880, duration: 0.1, peak: 0.05 * intensity, type: 'triangle' })
      break
    case 'mukbang.chew':
      playNoise(ctx, dest, { duration: 0.11, peak: 0.14 * intensity, type: 'bandpass', freq: 900, q: 1.1 })
      playTone(ctx, dest, { freq: 140, duration: 0.08, peak: 0.04 * intensity, type: 'triangle' })
      break
    case 'mukbang.happy':
      playTone(ctx, dest, { freq: 523, duration: 0.16, peak: 0.08 * intensity })
      playTone(ctx, dest, { freq: 659, duration: 0.2, peak: 0.07 * intensity })
      playTone(ctx, dest, { freq: 784, duration: 0.28, peak: 0.06 * intensity })
      break
    case 'hoof.brush':
      playNoise(ctx, dest, { duration: 0.18, peak: 0.12 * intensity * velocity, type: 'bandpass', freq: 1600, q: 0.6 })
      break
    case 'hoof.file':
      playNoise(ctx, dest, { duration: 0.14, peak: 0.16 * intensity * velocity, type: 'highpass', freq: 2100, q: 0.9 })
      playTone(ctx, dest, { freq: 1900, duration: 0.08, peak: 0.03 * intensity, type: 'sawtooth' })
      break
    case 'hoof.snap':
      playTone(ctx, dest, { freq: 420, duration: 0.12, peak: 0.1 * intensity, type: 'triangle' })
      playNoise(ctx, dest, { duration: 0.08, peak: 0.1 * intensity, type: 'bandpass', freq: 800 })
      break
    case 'hoof.hammer':
      playTone(ctx, dest, { freq: 180, duration: 0.1, peak: 0.16 * intensity, type: 'square' })
      playNoise(ctx, dest, { duration: 0.07, peak: 0.12 * intensity, type: 'highpass', freq: 2500 })
      break
    case 'hoof.clink':
      playTone(ctx, dest, { freq: 1480, duration: 0.22, peak: 0.1 * intensity, type: 'triangle' })
      playTone(ctx, dest, { freq: 2210, duration: 0.18, peak: 0.06 * intensity })
      playTone(ctx, dest, { freq: 3120, duration: 0.12, peak: 0.03 * intensity })
      break
    case 'hoof.complete':
    case 'ear.complete':
    case 'soap.complete':
    case 'keycap.complete':
      playTone(ctx, dest, { freq: 392, duration: 0.22, peak: 0.08 * intensity })
      playTone(ctx, dest, { freq: 523, duration: 0.28, peak: 0.08 * intensity })
      playTone(ctx, dest, { freq: 659, duration: 0.36, peak: 0.07 * intensity })
      playTone(ctx, dest, { freq: 784, duration: 0.5, peak: 0.06 * intensity })
      break
    case 'soap.scrape':
      playNoise(ctx, dest, {
        duration: 0.16,
        peak: 0.11 * intensity * (0.55 + velocity * 0.5),
        type: 'bandpass',
        freq: 1400 + velocity * 900,
        q: 0.7,
      })
      playNoise(ctx, dest, {
        duration: 0.1,
        peak: 0.05 * intensity,
        type: 'highpass',
        freq: 2600,
        q: 0.5,
      })
      break
    case 'soap.cut':
      playNoise(ctx, dest, {
        duration: 0.09,
        peak: 0.18 * intensity * (0.6 + velocity * 0.4),
        type: 'highpass',
        freq: 2800 + velocity * 800,
        q: 1.1,
      })
      playTone(ctx, dest, { freq: 1680, duration: 0.06, peak: 0.04 * intensity, type: 'triangle' })
      playTone(ctx, dest, { freq: 240, duration: 0.05, peak: 0.03 * intensity, type: 'square' })
      break
    case 'soap.clatter':
      playTone(ctx, dest, { freq: 190, duration: 0.08, peak: 0.08 * intensity, type: 'triangle' })
      playTone(ctx, dest, { freq: 320, duration: 0.06, peak: 0.04 * intensity, type: 'sine' })
      playNoise(ctx, dest, { duration: 0.07, peak: 0.07 * intensity, type: 'bandpass', freq: 720, q: 1.2 })
      break
    case 'keycap.lube':
      playNoise(ctx, dest, {
        duration: 0.22,
        peak: 0.07 * intensity * velocity,
        type: 'highpass',
        freq: 2400,
        q: 0.5,
        attack: 0.03,
      })
      playNoise(ctx, dest, { duration: 0.18, peak: 0.04 * intensity, type: 'bandpass', freq: 3800, q: 0.6 })
      break
    case 'keycap.snap':
      playTone(ctx, dest, { freq: 280, duration: 0.07, peak: 0.1 * intensity, type: 'square' })
      playNoise(ctx, dest, { duration: 0.06, peak: 0.1 * intensity, type: 'highpass', freq: 2200 })
      playTone(ctx, dest, { freq: 920, duration: 0.05, peak: 0.04 * intensity, type: 'triangle' })
      break
    case 'keycap.cap':
      playTone(ctx, dest, { freq: 340, duration: 0.08, peak: 0.08 * intensity, type: 'triangle' })
      playNoise(ctx, dest, { duration: 0.05, peak: 0.08 * intensity, type: 'bandpass', freq: 1600 })
      break
    case 'keycap.thock':
      playTone(ctx, dest, { freq: 92, duration: 0.12, peak: 0.16 * intensity, slide: 58, type: 'sine' })
      playTone(ctx, dest, { freq: 148, duration: 0.08, peak: 0.07 * intensity, type: 'triangle' })
      playNoise(ctx, dest, { duration: 0.08, peak: 0.08 * intensity, type: 'lowpass', freq: 420, q: 0.8 })
      break
    case 'keycap.creamy':
      playTone(ctx, dest, { freq: 210, duration: 0.11, peak: 0.1 * intensity, slide: 150, type: 'triangle' })
      playNoise(ctx, dest, { duration: 0.09, peak: 0.07 * intensity, type: 'bandpass', freq: 780, q: 1.1 })
      playTone(ctx, dest, { freq: 480, duration: 0.06, peak: 0.03 * intensity, type: 'sine' })
      break
    case 'keycap.clicky':
      playNoise(ctx, dest, { duration: 0.05, peak: 0.14 * intensity, type: 'highpass', freq: 4200, q: 1.4 })
      playTone(ctx, dest, { freq: 2480, duration: 0.04, peak: 0.07 * intensity, type: 'square' })
      playTone(ctx, dest, { freq: 1860, duration: 0.05, peak: 0.04 * intensity, type: 'triangle' })
      break
    case 'squish.press':
      playNoise(ctx, dest, {
        duration: 0.16,
        peak: 0.14 * intensity * (0.6 + velocity * 0.4),
        type: 'lowpass',
        freq: 700,
        q: 0.7,
        attack: 0.02,
      })
      playTone(ctx, dest, { freq: 160, duration: 0.14, peak: 0.05 * intensity, slide: 90, type: 'sine' })
      break
    case 'squish.stretch':
      playNoise(ctx, dest, {
        duration: 0.12,
        peak: 0.1 * intensity * velocity,
        type: 'bandpass',
        freq: 500 + velocity * 400,
        q: 1.3,
      })
      break
    case 'squish.release':
      playNoise(ctx, dest, { duration: 0.22, peak: 0.1 * intensity, type: 'lowpass', freq: 900, attack: 0.03 })
      playTone(ctx, dest, { freq: 210, duration: 0.2, peak: 0.04 * intensity, slide: 140 })
      break
    case 'ear.swab':
      playNoise(ctx, dest, { duration: 0.16, peak: 0.08 * intensity * velocity, type: 'bandpass', freq: 1100, q: 0.8 })
      break
    case 'ear.brush':
      playNoise(ctx, dest, { duration: 0.24, peak: 0.07 * intensity * velocity, type: 'highpass', freq: 2800, q: 0.5, attack: 0.04 })
      playNoise(ctx, dest, { duration: 0.2, peak: 0.04 * intensity, type: 'bandpass', freq: 4200, q: 0.7 })
      break
    case 'ear.pick':
      playTone(ctx, dest, { freq: 980, duration: 0.09, peak: 0.05 * intensity, type: 'triangle' })
      playNoise(ctx, dest, { duration: 0.08, peak: 0.07 * intensity, type: 'bandpass', freq: 1500 })
      break
    case 'ear.calm':
      playTone(ctx, dest, { freq: 330, duration: 0.4, peak: 0.04 * intensity, type: 'sine' })
      playNoise(ctx, dest, { duration: 0.35, peak: 0.03 * intensity, type: 'lowpass', freq: 600, attack: 0.08 })
      break
    default:
      playTone(ctx, dest, { freq: 440, duration: 0.08, peak: 0.05 })
  }
}

export function createSustain(
  ctx: AudioContext,
  dest: AudioNode,
  kind: 'brush' | 'swab' | 'stretch' | 'whisper' | 'scrape' | 'lube',
) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, 1.4)
  src.loop = true
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  gain.gain.value = 0.0001
  if (kind === 'brush') {
    filter.type = 'bandpass'
    filter.frequency.value = 1700
    filter.Q.value = 0.7
  } else if (kind === 'swab') {
    filter.type = 'bandpass'
    filter.frequency.value = 1050
    filter.Q.value = 0.9
  } else if (kind === 'stretch') {
    filter.type = 'lowpass'
    filter.frequency.value = 800
  } else if (kind === 'scrape') {
    filter.type = 'bandpass'
    filter.frequency.value = 1900
    filter.Q.value = 0.8
  } else if (kind === 'lube') {
    filter.type = 'highpass'
    filter.frequency.value = 2200
    filter.Q.value = 0.5
  } else {
    filter.type = 'highpass'
    filter.frequency.value = 2600
  }
  src.connect(filter)
  filter.connect(gain)
  gain.connect(dest)
  src.start()
  return {
    set(intensity: number) {
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.linearRampToValueAtTime(Math.max(0.0001, intensity), now + 0.04)
    },
    stop() {
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.08)
      src.stop(now + 0.12)
    },
  }
}
