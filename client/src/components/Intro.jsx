import { useEffect, useState } from 'react'
import Bridge from './Bridge.jsx'

const BUILD_MS = 2900
const LEAVE_MS = 750 // Matches the intro-lift animation in intro.css.

/** Opening screen. Calls `onReveal` when the page should start showing and `onDone` once it is covered no more. */
export default function Intro({ onReveal, onDone }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (leaving) {
      onReveal()
      const timer = setTimeout(onDone, LEAVE_MS)
      return () => clearTimeout(timer)
    }
    const leave = () => setLeaving(true)
    const escape = (e) => e.key === 'Escape' && leave()
    const timer = setTimeout(leave, BUILD_MS)
    window.addEventListener('keydown', escape)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', escape)
    }
  }, [leaving, onReveal, onDone])

  return (
    <div className={`intro ${leaving ? 'is-leaving' : ''}`} onClick={() => setLeaving(true)}>
      <div className="intro-scene" aria-hidden="true">
        <div className="intro-bridge">
          <Bridge split />
          <i className="intro-light" />
        </div>
        <p className="intro-word"><span>Skill</span><span>Bridge</span></p>
      </div>
      <button type="button" className="intro-skip">Skip intro</button>
    </div>
  )
}
