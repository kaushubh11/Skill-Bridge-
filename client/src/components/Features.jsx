import { useState } from 'react'
import { useInView } from '../hooks/useInView.js'
import { Lock } from './Icons.jsx'
import Waveform from './Waveform.jsx'

const skills = [['React', 92], ['Node.js', 80], ['MongoDB', 68], ['Docker', 30], ['CI/CD', 18]]
const heights = [12, 22, 34, 18, 44, 28, 14, 36, 48, 26, 16, 38, 22, 12, 30, 42, 20, 14, 32, 24]
const candidates = [
  { name: 'Aarav S.', score: 91, stage: 'Eligible' },
  { name: 'Mina T.', score: 86, stage: 'Eligible' },
  { name: 'Rohan K.', score: 72, stage: 'Practising' },
  { name: 'Sita G.', score: 58, stage: 'Eligible' },
]

function SkillGapCard() {
  const [ref, inView] = useInView()
  return (
    <article ref={ref} id="graduates" className={`card card-gap ${inView ? 'in-view' : ''}`}>
      <span className="chip">Skill-gap analysis</span>
      <h3>See the gap before the employer does.</h3>
      <p>Compare your CV with any job and get matched and missing skills, ranked by what matters.</p>
      <ul className="skills">
        {skills.map(([name, value], i) => (
          <li key={name}>
            <b>{name}</b>
            <span className={`track ${value < 50 ? 'is-low' : ''}`}><i style={{ width: `${value}%`, '--i': i }} /></span>
            <span>{value}%</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

function ShortlistCard() {
  const [ref, inView] = useInView()
  const [threshold, setThreshold] = useState(70)
  return (
    <article ref={ref} id="employers" className={`card card-shortlist ${inView ? 'in-view' : ''}`}>
      <div className="between">
        <span className="chip">For employers</span>
        <label className="threshold">
          Threshold
          <input type="range" min="50" max="95" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
          <output>{threshold}</output>
        </label>
      </div>
      <h3>A ranked shortlist you can trust.</h3>
      <ol className="candidates">
        {candidates.map(({ name, score, stage }, i) => {
          const passes = score >= threshold
          return (
            <li key={name}>
              <span className="initial" aria-hidden="true">{name[0]}</span>
              <b>{name}</b>
              <span className={`track ${passes ? '' : 'is-low'}`}><i style={{ width: `${score}%`, '--i': i }} /></span>
              <strong>{score}</strong>
              <span className={`chip ${!passes ? 'chip-gap' : stage === 'Eligible' ? 'chip-lime' : ''}`}>
                {passes ? stage : 'Below threshold'}
              </span>
            </li>
          )
        })}
      </ol>
    </article>
  )
}

export default function Features() {
  return (
    <section className="section features">
      <div className="section-head">
        <div>
          <span className="kicker">What you get</span>
          <h2>One flow for <em>graduates</em> and employers.</h2>
        </div>
        <p>Practise, apply, get screened and interview, all in one place. No more guessing what a job really needs.</p>
      </div>

      <div className="bento bento-top">
        <SkillGapCard />
        <article className="card card-dark">
          <span className="chip chip-dark">Mock interviews</span>
          <h3>Practise like it is real.</h3>
          <p>Questions written for the role, with feedback after every answer.</p>
          <div className="push-down">
            <Waveform heights={heights} played={12} size="large" />
            <span className="answer"><i />Clear structure · add a metric</span>
          </div>
        </article>
        <article className="card card-lime">
          <span className="chip chip-ink">Explainable</span>
          <h3>Every score has a reason.</h3>
          <ul className="reasons">
            <li><i />Matched 5 of 6 required skills</li>
            <li><i />Project experience fits the role</li>
            <li className="is-gap"><i />Gap: Docker and CI/CD</li>
          </ul>
          <strong className="push-down">A person always makes the final decision.</strong>
        </article>
      </div>

      <div className="bento bento-bottom">
        <article id="privacy" className="card card-mint">
          <div className="between">
            <span className="chip chip-white">On-device camera</span>
            <span className="lock"><Lock /></span>
          </div>
          <p className="big-stat"><span>0</span><b>bytes of video<br />stored or uploaded</b></p>
          <p>Head and gaze checks run in your browser. Only simple event flags leave the device.</p>
        </article>
        <ShortlistCard />
      </div>
    </section>
  )
}
