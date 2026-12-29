import { useEffect, useState } from 'react'
import Reveal from './Reveal.jsx'
import Waveform from './Waveform.jsx'

const heights = [12, 22, 34, 18, 44, 28, 14, 36, 48, 26, 16, 38, 22, 12, 30, 42, 20, 14, 32, 24]
const feedback = ['Clear structure · add a metric', 'Good example · say what you learned', 'Confident start · keep it shorter']

/** A small demo of a mock interview: the bars fill up, then feedback appears. */
export default function PracticeCard() {
  const [round, setRound] = useState(0)
  const [played, setPlayed] = useState(0)
  const [listening, setListening] = useState(false)

  useEffect(() => {
    if (!listening) return
    const timer = setTimeout(() => {
      setPlayed(played + 1)
      if (played + 1 === heights.length) setListening(false)
    }, 110)
    return () => clearTimeout(timer)
  }, [listening, played])

  const done = played === heights.length
  const start = () => {
    if (done) setRound((round + 1) % feedback.length)
    setPlayed(0)
    setListening(true)
  }

  return (
    <Reveal as="article" className="card card-dark" delay={100}>
      <span className="chip chip-dark">Mock interviews</span>
      <h3>Practise like it is real.</h3>
      <p>Questions written for the role, with feedback after every answer.</p>
      <div className={`push-down ${listening ? 'is-listening' : ''}`}>
        <Waveform heights={heights} played={played} size="large" />
        <span className="answer" role="status">
          <i />
          <span key={`${listening}-${done}-${round}`}>{listening ? 'Listening to the answer…' : done ? feedback[round] : 'Feedback will appear here'}</span>
        </span>
        <button type="button" className="demo-button" disabled={listening} onClick={start}>
          {listening ? 'Listening…' : done ? 'Try another answer' : 'Play a demo answer'}
        </button>
      </div>
    </Reveal>
  )
}
