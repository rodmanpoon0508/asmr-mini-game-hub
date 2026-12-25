import type { PlayOptions, SoundId } from '../types/audio'
import { SAMPLE_HOOK_MAP } from './registry'
import { createSustain, synthesize } from './procedural'

type SustainKind = 'brush' | 'swab' | 'stretch' | 'whisper' | 'scrape' | 'lube'

class AsmrEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private muted = false
  private volume = 0.8
  private unlocked = false
  private samples = new Map<SoundId, AudioBuffer | 'missing'>()
  private loading = new Map<SoundId, Promise<void>>()
  private sustains = new Map<string, ReturnType<typeof createSustain>>()

  get isUnlocked() {
    return this.unlocked
  }

  async unlock() {
    const ctx = this.ensure()
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    this.unlocked = ctx.state === 'running'
    return this.unlocked
  }

  setMuted(muted: boolean) {
    this.muted = muted
    this.applyGain()
  }

  setVolume(volume: number) {
    this.volume = Math.min(1, Math.max(0, volume))
    this.applyGain()
  }

  async play(id: SoundId, options: PlayOptions = {}) {
    if (!this.unlocked) return
    const ctx = this.ensure()
    const dest = this.master
    if (!dest) return
    await this.ensureSample(id)
    const sample = this.samples.get(id)
    if (sample && sample !== 'missing') {
      const src = ctx.createBufferSource()
      src.buffer = sample
      const g = ctx.createGain()
      const intensity = options.intensity ?? 0.85
      g.gain.value = Math.min(1, intensity)
      src.connect(g)
      g.connect(dest)
      src.start()
      return
    }
    synthesize(ctx, dest, id, options)
  }

  startSustain(key: string, kind: SustainKind) {
    if (!this.unlocked) return
    this.stopSustain(key)
    const dest = this.master
    if (!dest) return
    this.sustains.set(key, createSustain(this.ensure(), dest, kind))
  }

  updateSustain(key: string, intensity: number) {
    this.sustains.get(key)?.set(intensity)
  }

  stopSustain(key: string) {
    const node = this.sustains.get(key)
    if (!node) return
    node.stop()
    this.sustains.delete(key)
  }

  stopAllSustains() {
    for (const key of [...this.sustains.keys()]) {
      this.stopSustain(key)
    }
  }

  private ensure() {
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.master = this.ctx.createGain()
      this.master.connect(this.ctx.destination)
      this.applyGain()
    }
    return this.ctx
  }

  private applyGain() {
    if (!this.master || !this.ctx) return
    const value = this.muted ? 0 : this.volume
    this.master.gain.setTargetAtTime(value, this.ctx.currentTime, 0.02)
  }

  private async ensureSample(id: SoundId) {
    if (this.samples.has(id)) return
    const pending = this.loading.get(id)
    if (pending) {
      await pending
      return
    }
    const task = this.loadSample(id)
    this.loading.set(id, task)
    await task
    this.loading.delete(id)
  }

  private async loadSample(id: SoundId) {
    const url = SAMPLE_HOOK_MAP[id]
    if (!url) {
      this.samples.set(id, 'missing')
      return
    }
    try {
      const res = await fetch(url, { method: 'GET' })
      if (!res.ok) {
        this.samples.set(id, 'missing')
        return
      }
      const type = res.headers.get('content-type') ?? ''
      if (type.includes('text/html')) {
        this.samples.set(id, 'missing')
        return
      }
      const data = await res.arrayBuffer()
      if (data.byteLength < 64) {
        this.samples.set(id, 'missing')
        return
      }
      const buffer = await this.ensure().decodeAudioData(data.slice(0))
      this.samples.set(id, buffer)
    } catch {
      this.samples.set(id, 'missing')
    }
  }
}

export const audioEngine = new AsmrEngine()
