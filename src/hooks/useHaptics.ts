export function pulseHaptics(enabled: boolean, pattern: number | number[]) {
  if (!enabled) return
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(pattern)
  } catch {
    // Vibration is optional and may be blocked by the browser.
  }
}
