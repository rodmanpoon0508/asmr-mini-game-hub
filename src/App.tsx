import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Hub } from './components/Hub'
import { PhoneShell } from './components/PhoneShell'
import { Splash } from './components/Splash'
import { SettingsProvider } from './context/SettingsContext'
import { EarSpa } from './games/ear-spa/EarSpa'
import { HoofShoe } from './games/hoof-shoe/HoofShoe'
import { KeycapStudio } from './games/keycap-studio/KeycapStudio'
import { MukbangFeed } from './games/mukbang/MukbangFeed'
import { SoapSlice } from './games/soap-slice/SoapSlice'
import { SquishLab } from './games/squish-lab/SquishLab'

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <PhoneShell>
          <Routes>
            <Route path="/" element={<Splash />} />
            <Route path="/games" element={<Hub />} />
            <Route path="/mukbang" element={<MukbangFeed />} />
            <Route path="/hoof-shoe" element={<HoofShoe />} />
            <Route path="/squish-lab" element={<SquishLab />} />
            <Route path="/ear-spa" element={<EarSpa />} />
            <Route path="/soap-slice" element={<SoapSlice />} />
            <Route path="/keycap-studio" element={<KeycapStudio />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PhoneShell>
      </BrowserRouter>
    </SettingsProvider>
  )
}
