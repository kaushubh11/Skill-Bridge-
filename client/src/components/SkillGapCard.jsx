import { useState } from 'react'
import Reveal from './Reveal.jsx'

const jobs = {
  Backend: [['React', 92], ['Node.js', 80], ['MongoDB', 68], ['Docker', 30], ['CI/CD', 18]],
  Frontend: [['React', 92], ['JavaScript', 88], ['CSS', 81], ['TypeScript', 42], ['Testing', 25]],
  Data: [['Python', 74], ['SQL', 70], ['Statistics', 55], ['Power BI', 35], ['Pandas', 22]],
}

export default function SkillGapCard() {
  const [job, setJob] = useState('Backend')
  const skills = jobs[job]
  const matched = skills.filter(([, value]) => value >= 50).length
  return (
    <Reveal as="article" id="graduates" className="card card-gap">
      <div className="between">
        <span className="chip">Skill-gap analysis</span>
        <div className="job-tabs" role="group" aria-label="Example job">
          {Object.keys(jobs).map((name) => (
            <button key={name} type="button" aria-pressed={name === job} onClick={() => setJob(name)}>{name}</button>
          ))}
        </div>
      </div>
      <h3>See the gap before the employer does.</h3>
      <p>Compare your CV with any job and get matched and missing skills, ranked by what matters.</p>
      {/* Rows are keyed by position so each bar slides to its new value. */}
      <ul className="skills">
        {skills.map(([name, value], i) => (
          <li key={i}>
            <b>{name}</b>
            <span className={`track ${value < 50 ? 'is-low' : ''}`}><i style={{ width: `${value}%`, '--i': i }} /></span>
            <span>{value}%</span>
          </li>
        ))}
      </ul>
      <p className="skills-summary" role="status"><b>{matched} of {skills.length}</b> skills matched for this example job</p>
    </Reveal>
  )
}
