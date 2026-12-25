import { Capacitor } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'

export function markNativeShell() {
  if (Capacitor.isNativePlatform()) {
    document.documentElement.classList.add('is-native')
  }
}

export async function hideNativeSplash() {
  if (!Capacitor.isNativePlatform()) return
  try {
    await SplashScreen.hide()
  } catch {
    // Native splash is optional on web and during local preview.
  }
}
