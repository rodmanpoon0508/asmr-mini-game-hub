# ASMR sample hook slots

The game runs on procedural Web Audio by default. Drop studio-recorded clips here to replace a sound. Missing files are ignored.

Use `.mp3` (or change the extension in `src/audio/registry.ts` to `.wav`).

```
public/audio/ui/tap.mp3
public/audio/mukbang/crunch.mp3
public/audio/mukbang/slurp.mp3
public/audio/mukbang/sip.mp3
public/audio/mukbang/macaron.mp3
public/audio/mukbang/chew.mp3
public/audio/mukbang/happy.mp3
public/audio/hoof/brush.mp3
public/audio/hoof/file.mp3
public/audio/hoof/snap.mp3
public/audio/hoof/hammer.mp3
public/audio/hoof/clink.mp3
public/audio/hoof/complete.mp3
public/audio/squish/press.mp3
public/audio/squish/stretch.mp3
public/audio/squish/release.mp3
public/audio/ear/swab.mp3
public/audio/ear/brush.mp3
public/audio/ear/pick.mp3
public/audio/ear/calm.mp3
public/audio/ear/complete.mp3
public/audio/soap/scrape.mp3
public/audio/soap/cut.mp3
public/audio/soap/clatter.mp3
public/audio/soap/complete.mp3
public/audio/keycap/lube.mp3
public/audio/keycap/snap.mp3
public/audio/keycap/cap.mp3
public/audio/keycap/thock.mp3
public/audio/keycap/creamy.mp3
public/audio/keycap/clicky.mp3
public/audio/keycap/complete.mp3
```

Registry: `/agent/src/audio/registry.ts`
Engine loader: `/agent/src/audio/engine.ts`
Procedural fallback: `/agent/src/audio/procedural.ts`
