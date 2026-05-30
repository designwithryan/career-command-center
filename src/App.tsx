import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Nav } from './components/Nav'
import { Dashboard } from './pages/Dashboard'
import { Prep } from './pages/Prep'
import { Practice } from './pages/Practice'
import { Jobs } from './pages/Jobs'
import { Tracker } from './pages/Tracker'
import { Settings } from './pages/Settings'

export default function App() {
  return (
    <BrowserRouter basename="/career-command-center">
      <Nav />
      <main className="max-w-4xl mx-auto w-full px-4 py-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/prep" element={<Prep />} />
          <Route path="/prep/:id" element={<Practice />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/tracker" element={<Tracker />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
