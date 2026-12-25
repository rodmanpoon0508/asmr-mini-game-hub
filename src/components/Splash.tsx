import { useNavigate } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'

export function Splash() {
  const navigate = useNavigate()
  const { unlockAudio, haptic } = useSettings()

  const enter = () => {
    void unlockAudio()
    haptic(10)
    navigate('/games')
  }

  return (
    <button
      type="button"
      className="splash-screen safe-screen"
      onPointerDown={enter}
      aria-label="Tap anywhere to enter ASMR"
    >
      <div className="splash-logo" aria-hidden>
        <span className="splash-mark">ASMR</span>
      </div>
      <p className="splash-hint">Tap anywhere to enter</p>
    </button>
  )
}
