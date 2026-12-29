import { useState } from 'react'
import { Chevron } from './Icons.jsx'
import Reveal from './Reveal.jsx'

const candidates = [
  { name: 'Aarav S.', score: 91, stage: 'Eligible', why: 'Matches every required skill, with two projects close to this role.' },
  { name: 'Mina T.', score: 86, stage: 'Eligible', why: 'Strong Node.js and MongoDB experience. The gap is CI/CD.' },
  { name: 'Rohan K.', score: 72, stage: 'Practising', why: 'Good foundations. Practising Docker before the interview.' },
  { name: 'Sita G.', score: 58, stage: 'Eligible', why: 'Solid React work, but little backend experience so far.' },
]

export default function ShortlistCard() {
  const [threshold, setThreshold] = useState(70)
  const [opened, setOpened] = useState(null)
  const passing = candidates.filter(({ score }) => score >= threshold).length
  return (
    <Reveal as="article" id="employers" className="card card-shortlist" delay={100}>
      <div className="between">
        <span className="chip">For employers</span>
        <label className="threshold">
          Threshold
          <input type="range" min="50" max="95" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
          <output>{threshold}</output>
        </label>
      </div>
      <h3>A ranked shortlist you can trust.</h3>
      <p>{passing} of {candidates.length} pass. Move the threshold, or open a candidate to see why.</p>
      <ol className="candidates">
        {candidates.map(({ name, score, stage, why }, i) => {
          const passes = score >= threshold
          const isOpen = opened === name
          return (
            <li key={name} className={`${passes ? '' : 'is-out'} ${isOpen ? 'is-open' : ''}`}>
              <button type="button" className="candidate" aria-expanded={isOpen} aria-controls={`why-${i}`} onClick={() => setOpened(isOpen ? null : name)}>
                <span className="initial" aria-hidden="true">{name[0]}</span>
                <b>{name}</b>
                <span className={`track ${passes ? '' : 'is-low'}`}><i style={{ width: `${score}%`, '--i': i }} /></span>
                <strong>{score}</strong>
                <span className={`chip ${!passes ? 'chip-gap' : stage === 'Eligible' ? 'chip-lime' : ''}`}>
                  {passes ? stage : 'Below threshold'}
                </span>
                <Chevron />
              </button>
              <div id={`why-${i}`} className="why"><p>{why}</p></div>
            </li>
          )
        })}
      </ol>
    </Reveal>
  )
}
