import { Lock } from './Icons.jsx'
import PracticeCard from './PracticeCard.jsx'
import Reveal from './Reveal.jsx'
import ShortlistCard from './ShortlistCard.jsx'
import SkillGapCard from './SkillGapCard.jsx'

/** Tells the card under the mouse where the pointer is. CSS draws a soft glow there. */
function glow(e) {
  const card = e.pointerType === 'mouse' && e.target.closest('.card')
  if (!card) return
  const box = card.getBoundingClientRect()
  card.style.setProperty('--x', `${e.clientX - box.left}px`)
  card.style.setProperty('--y', `${e.clientY - box.top}px`)
}

export default function Features() {
  return (
    <section className="section features" onPointerMove={glow}>
      <Reveal className="section-head">
        <div>
          <span className="kicker">What you get</span>
          <h2>One flow for <em>graduates</em> and employers.</h2>
        </div>
        <p>Practise, apply, get screened and interview, all in one place. No more guessing what a job really needs.</p>
      </Reveal>

      <div className="bento bento-top">
        <SkillGapCard />
        <PracticeCard />
        <Reveal as="article" className="card card-lime" delay={200}>
          <span className="chip chip-ink">Explainable</span>
          <h3>Every score has a reason.</h3>
          <ul className="reasons">
            <li><i />Matched 5 of 6 required skills</li>
            <li><i />Project experience fits the role</li>
            <li className="is-gap"><i />Gap: Docker and CI/CD</li>
          </ul>
          <strong className="push-down">A person always makes the final decision.</strong>
        </Reveal>
      </div>

      <div className="bento bento-bottom">
        <Reveal as="article" id="privacy" className="card card-mint">
          <div className="between">
            <span className="chip chip-white">On-device camera</span>
            <span className="lock"><Lock /></span>
          </div>
          <p className="big-stat"><span>0</span><b>bytes of video<br />stored or uploaded</b></p>
          <p>Head and gaze checks run in your browser. Only simple event flags leave the device.</p>
        </Reveal>
        <ShortlistCard />
      </div>
    </section>
  )
}
