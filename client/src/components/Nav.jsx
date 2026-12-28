import { useState } from 'react'
import { Link } from 'react-router-dom'

const links = [
  ['Graduates', '/#graduates'],
  ['Employers', '/#employers'],
  ['How it works', '/#how-it-works'],
  ['Privacy', '/#privacy'],
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <header className="nav" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div className={`nav-pill ${open ? 'is-open' : ''}`}>
        <Link className="wordmark" to="/" onClick={close}>SkillBridge</Link>
        <nav id="main-menu" className="nav-links" aria-label="Main">
          {links.map(([label, to]) => <Link key={label} to={to} onClick={close}>{label}</Link>)}
          <Link className="only-mobile" to="/login" onClick={close}>Log in</Link>
        </nav>
        <div className="nav-actions">
          <Link className="nav-login" to="/login">Log in</Link>
          <Link className="button button-small" to="/signup">Get started</Link>
          <button type="button" className="menu-button" aria-expanded={open} aria-controls="main-menu" aria-label="Menu" onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}
