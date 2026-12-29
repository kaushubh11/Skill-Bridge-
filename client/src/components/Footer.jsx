import { Link } from 'react-router-dom'
import Reveal from './Reveal.jsx'

// Items without a link are shown as plain text until their page exists.
const columns = [
  ['Product', [['Graduates', '/#graduates'], ['Employers', '/#employers'], ['How it works', '/#how-it-works']]],
  ['Trust', [['Privacy', '/#privacy'], ['Camera and data', '/#privacy'], ['Terms']]],
  ['Project', [['Final Year Project 2026'], ['Islington College'], ['Contact']]],
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <p>The bridge between<br />graduates and the jobs<br />they want.</p>
        <div className="footer-columns">
          {columns.map(([title, items]) => (
            <div key={title}>
              <span className="kicker">{title}</span>
              {items.map(([label, to]) => (to ? <Link key={label} to={to}>{label}</Link> : <span key={label}>{label}</span>))}
            </div>
          ))}
        </div>
      </div>
      <Reveal className="footer-word" aria-hidden="true">
        {[...'SkillBridge'].map((letter, i) => <span key={i} style={{ '--i': i }}>{letter}</span>)}
      </Reveal>
    </footer>
  )
}
