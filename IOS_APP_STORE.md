# ASMR iOS App Store notes

This document separates work already done in the repo from steps that must run on a Mac with Xcode. This Linux machine cannot sign, archive, or upload an IPA. No App Store upload happened here.

## What this repo already contains

- Vite + React web app with all 6 games: Mukbang Feed, Hoof & Shoe, Squish Lab, Ear Spa, Soap Slice, Keycap Studio.
- Splash at `/` with tap-to-enter, then the hub at `/games`.
- Capacitor config: `appId` `com.picknco.asmr`, `appName` `ASMR`, `webDir` `dist`.
- Native iOS project generated with `npx cap add ios` under `ios/`.
- Placeholder icon and splash art in `ios/App/App/Assets.xcassets/` and `resources/`.
- Local fonts bundled in the web build so the hub does not depend on Google Fonts at runtime.
- Procedural Web Audio. No microphone, camera, location, or tracking SDKs.

## Commands that work on this Linux VM

```bash
cd /agent
npm install
npm run build:web
npm run build:ios
```

`build:ios` runs `vite build && npx cap sync ios`. Capacitor 9 CLI needs Node 24 or newer.

`npx cap add ios` succeeded on this Linux VM and wrote the Xcode project. CocoaPods / `pod install` is not required for this Capacitor 9 project because plugins ship Swift Package Manager support. Opening, signing, and archiving still need a Mac.

## Mac-only steps

These cannot be completed on this Linux VM.

### 1. Apple Developer enrollment and Bundle ID

1. Enroll at [developer.apple.com](https://developer.apple.com) with the Apple ID that will own the app.
2. In Certificates, Identifiers & Profiles, create an App ID with Bundle ID `com.picknco.asmr`.
3. Enable no extra capabilities unless a later native feature needs them. This app does not need Push, iCloud, or Associated Domains.

### 2. Replace placeholder art

The checked-in icon and splash images are pastel placeholders, not final store art.

1. Replace `resources/icon.png` (1024×1024) and `resources/splash.png` (2732×2732).
2. Copy the final files into:
   - `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`
   - `ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732.png` and the `-1` / `-2` copies
3. Or run a Mac asset tool such as `@capacitor/assets` after installing it.

The native splash is only a brief launch screen. After it hides, the in-app tap-to-enter splash must still appear.

### 3. Xcode signing

1. On a Mac, run `npm install && npm run build:ios`.
2. Open `ios/App/App.xcodeproj` in Xcode.
3. Select the App target → Signing & Capabilities.
4. Choose the enrolled team. Confirm Bundle Identifier `com.picknco.asmr`.
5. Use Automatically manage signing for development, or install a distribution certificate and App Store profile.

### 4. Info.plist audio notes

`ios/App/App/Info.plist` currently has no microphone, camera, or tracking usage strings. Leave it that way unless a later feature needs them.

- Playback uses Web Audio synthesis inside WKWebView after the first tap.
- Do **not** add `NSMicrophoneUsageDescription` unless recording is added.
- Do **not** add App Tracking Transparency or `NSUserTrackingUsageDescription`.
- Background audio is not required. The games play only while the app is in the foreground.
- If Xcode warns about `UIRequiredDeviceCapabilities` still listing `armv7`, update it to `arm64` on the Mac before submission.

### 5. Privacy label

If the shipped binary still has no analytics, ads, accounts, or tracking:

- Data Not Collected is the matching App Store privacy answer.
- The app stores only local mute / volume / haptics preferences in `localStorage`.
- Re-check the label if any SDK is added later.

### 6. Offline play

All 6 games, procedural audio, and bundled fonts ship inside the app. After `cap sync`, confirm `ios/App/App/public/index.html` uses relative `./assets/...` paths. Do not point the WebView at the Vite dev server for a store build.

On device, airplane-mode the phone and open each game from the hub. Back to Hub must return to `/games`, not the splash, until the app is killed and relaunched.

### 7. TestFlight and App Review

1. In Xcode: Product → Archive, then Distribute App → App Store Connect.
2. In App Store Connect, create the app record for `com.picknco.asmr`.
3. Upload the build, add it to TestFlight, and install it on a device.
4. Test splash tap, audio unlock, all 6 games, Reset, Back to Hub, mute, and haptics.
5. Submit for review with screenshots, a short description, and the privacy answers above.
6. Review notes can say the first screen is tap-to-enter so audio can start, and that the app works offline.

No IPA was produced on this Linux machine, and nothing was uploaded to App Store Connect.
