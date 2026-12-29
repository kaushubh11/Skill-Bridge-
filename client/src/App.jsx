import { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './auth.jsx'
import Intro from './components/Intro.jsx'
import Home from './pages/Home.jsx'
import Auth from './pages/Auth.jsx'
import Dashboard from './pages/Dashboard.jsx'

/** Opens each page at the top, or at a section such as /#privacy. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, key])
  return null
}

/** The intro plays when the site is opened on the home page, unless motion is reduced. */
const shouldPlayIntro = ({ pathname, hash }) =>
  pathname === '/' && !hash && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const location = useLocation()
  // 'playing' covers the page, 'revealing' lifts the cover, 'done' removes it.
  const [intro, setIntro] = useState(() => (shouldPlayIntro(location) ? 'playing' : 'done'))
  const reveal = useCallback(() => setIntro('revealing'), [])
  const finish = useCallback(() => setIntro('done'), [])

  return (
    <AuthProvider>
      {intro !== 'done' && <Intro onReveal={reveal} onDone={finish} />}
      {/* The page mounts as the cover lifts, so its own entrance animations are seen. */}
      {intro !== 'playing' && <Pages />}
    </AuthProvider>
  )
}

function Pages() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Auth key="signup" mode="signup" />} />
        <Route path="/login" element={<Auth key="login" mode="login" />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
