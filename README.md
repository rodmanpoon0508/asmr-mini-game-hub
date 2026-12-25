# ASMR

A mobile-first mini-game hub with six cozy sensory games: Mukbang Feed, Hoof & Shoe, Squish Lab, Ear Spa, Soap Slice, and Keycap Studio.

The first screen is a tap-to-enter splash at `/`. The game selector lives at `/games`.

## Run

```bash
cd /agent
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

Web production build:

```bash
npm run build:web
npm run preview
```

iOS sync, after the web build:

```bash
npm run build:ios
```

Capacitor 9 CLI needs Node 24 or newer. Signing, TestFlight, and App Store upload must run on a Mac with Xcode. See `IOS_APP_STORE.md`.

## Audio

Sounds start after the first tap or click. Mute and volume live in the hub and game bars.

Playback is procedural Web Audio by default. To swap in studio clips, drop files into the paths listed in `public/audio/README.md` and `src/audio/registry.ts`.

## Stack

React, TypeScript, Vite, Tailwind CSS, Capacitor. Pointer events for mouse and touch.
