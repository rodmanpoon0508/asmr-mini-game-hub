import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle } from '@capacitor/haptics'

function webVibrate(pattern: number | number[]) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(pattern)
  } catch {
    // Vibration is optional and may be blocked by the browser.
  }
}

function impactFor(pattern: number | number[]) {
  const peak = Array.isArray(pattern) ? Math.max(...pattern) : pattern
  if (peak >= 24) return ImpactStyle.Heavy
  if (peak >= 14) return ImpactStyle.Medium
  return ImpactStyle.Light
}

export function pulseHaptics(enabled: boolean, pattern: number | number[]) {
  if (!enabled) return
  if (Capacitor.isNativePlatform()) {
    void Haptics.impact({ style: impactFor(pattern) }).catch(() => {
      webVibrate(pattern)
    })
    return
  }
  webVibrate(pattern)
}
