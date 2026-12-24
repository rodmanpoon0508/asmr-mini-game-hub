# ASMR

A mobile-first mini-game hub with four cozy sensory games: Mukbang Feed, Hoof & Shoe, Squish Lab, and Ear Spa.

## Run

```bash
cd /agent
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

Production build:

```bash
npm run build
npm run preview
```

## Audio

Sounds start after the first tap or click. Mute and volume live in the top bar.

Playback is procedural Web Audio by default. To swap in studio clips, drop files into the paths listed in `public/audio/README.md` and `src/audio/registry.ts`.

## Stack

React, TypeScript, Vite, Tailwind CSS. Pointer events for mouse and touch.
