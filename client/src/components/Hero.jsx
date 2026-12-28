import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCountUp } from '../hooks/useCountUp.js'
import { Arrow } from './Icons.jsx'
import Waveform from './Waveform.jsx'

const heights = [10, 18, 28, 16, 34, 22, 12, 26, 36, 20, 14, 30, 18, 10, 24, 32, 16, 12]

export default function Hero() {
  const visual = useRef(null)
  const [practised, setPractised] = useState(false)
  const score = useCountUp(practised ? 92 : 86)

  // The cards drift a little with the mouse. CSS turns the values into movement.
  const follow = (e) => {
    if (e.pointerType !== 'mouse') return
    const box = visual.current.getBoundingClientRect()
    visual.current.style.setProperty('--mx', ((e.clientX - box.left) / box.width - 0.5).toFixed(3))
    visual.current.style.setProperty('--my', ((e.clientY - box.top) / box.height - 0.5).toFixed(3))
  }
  const settle = () => {
    visual.current.style.setProperty('--mx', 0)
    visual.current.style.setProperty('--my', 0)
  }

  return (
    <section className="hero" onPointerMove={follow} onPointerLeave={settle}>
      <div className="hero-copy">
        <p className="eyebrow"><i />AI interview prep + smarter hiring</p>
        <h1>Bridge the gap between graduate and <em>hired</em>.</h1>
        <p className="lead">
          SkillBridge shows graduates exactly what a job needs, lets them rehearse with AI mock
          interviews, and gives employers an explainable shortlist. People make every final call.
        </p>
        <div className="hero-actions">
          <Link className="button" to="/signup?role=graduate">I'm a graduate <Arrow /></Link>
          <Link className="text-button" to="/signup?role=employer">I'm an employer <Arrow /></Link>
        </div>
        <div className="proof">
          <span className="proof-dots" aria-hidden="true"><i /><i /><i /><i /></span>
          Made for fresh graduates and hiring teams in Nepal
        </div>
      </div>

      <div className="hero-visual" ref={visual}>
        <div className="halo" />
        <div className="match-card">
          <div className="between">
            <span className="small-label">Match report</span>
            <span className="chip">Junior Backend</span>
          </div>
          <p className="score" aria-live="polite"><strong>{score}</strong>% match</p>
          <div className="bar"><i style={{ width: `${score}%` }} /></div>
          <div className="chips">
            <span className="chip">React</span><span className="chip">Node.js</span><span className="chip">MongoDB</span>
            {practised && <span className="chip chip-new">Docker</span>}
          </div>
          <div className="chips">
            {!practised && <span className="chip chip-gap">Gap · Docker</span>}
            <span className="chip chip-gap">Gap · CI/CD</span>
          </div>
        </div>
        <span className="float float-eligible">Eligible ✓</span>
        <button type="button" className="float float-practise" aria-pressed={practised} onClick={() => setPractised(!practised)}>
          {practised ? '✓ Docker practised' : '+ Practise Docker'}
        </button>
        <div className="interview-card">
          <div className="camera">
            <span className="camera-head" /><span className="camera-shoulders" />
            <span className="camera-tag"><i />On-device only</span>
            <span className="camera-timer">02:14</span>
          </div>
          <div className="question">
            <span className="kicker">Question 3 of 8</span>
            <p>Tell me about a project you are proud of and what you would change.</p>
            <Waveform heights={heights} played={11} />
          </div>
        </div>
      </div>
    </section>
  )
}
