import { useState } from 'react'
import { useInView } from '../hooks/useInView.js'
import Reveal from './Reveal.jsx'

const steps = [
  ['Apply', 'Pick a job and submit your CV in a minute.'],
  ['Get screened', 'AI compares your CV with the job and explains the result.'],
  ['Practise', 'Not ready yet? Rehearse with role-specific mock interviews.'],
  ['Interview', 'Take the evaluation interview before the deadline.'],
]

export default function Steps() {
  const [ref, inView] = useInView(0.15)
  // Hovering or tapping a step highlights it. Every step up to it gets a filled line.
  const [active, setActive] = useState(steps.length - 1)
  return (
    <section id="how-it-works" className="section how">
      <Reveal>
        <span className="kicker">How it works</span>
        <h2>From application to interview, in <em>four steps</em>.</h2>
      </Reveal>
      <ol ref={ref} className={`steps ${inView ? 'in-view' : ''}`}>
        {steps.map(([title, text], i) => (
          <li key={title} style={{ '--i': i }} className={`${i <= active ? 'is-reached' : ''} ${i === active ? 'is-active' : ''}`}
            onPointerEnter={() => setActive(i)} onClick={() => setActive(i)}>
            <span className="step-number" aria-hidden="true">0{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
