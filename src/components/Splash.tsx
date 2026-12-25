import { useNavigate } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import yarnEmblem from '../assets/splash/yarn-emblem.png'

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
      className="splash-screen linen-screen safe-screen"
      onPointerDown={enter}
      aria-label="Tap anywhere to enter ASMR"
    >
      <div className="splash-stack">
        <img className="splash-yarn" src={yarnEmblem} alt="" />
        <h1 className="splash-title">ASMR</h1>
        <p className="splash-subtitle">sensory mini-games</p>
      </div>
      <p className="splash-hint">
        <span className="splash-rule" />
        <span className="splash-dot" />
        Tap anywhere to enter
        <span className="splash-dot" />
        <span className="splash-rule" />
      </p>
    </button>
  )
}
