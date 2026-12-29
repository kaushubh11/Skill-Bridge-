import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

const links = [
  ['Graduates', '/#graduates'],
  ['Employers', '/#employers'],
  ['How it works', '/#how-it-works'],
  ['Privacy', '/#privacy'],
]

export default function Nav() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const header = useRef(null)
  const close = () => setOpen(false)

  // Tapping anywhere outside the open menu closes it.
  useEffect(() => {
    if (!open) return
    const outside = (e) => !header.current.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  return (
    <header ref={header} className="nav" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div className="scroll-progress" aria-hidden="true" />
      <div className={`nav-pill ${open ? 'is-open' : ''}`}>
        <Link className="wordmark" to="/" onClick={close}>SkillBridge</Link>
        <nav id="main-menu" className="nav-links" aria-label="Main">
          {links.map(([label, to], i) => <Link key={label} to={to} style={{ '--i': i }} onClick={close}>{label}</Link>)}
          {!user && <Link className="only-mobile" to="/login" style={{ '--i': links.length }} onClick={close}>Log in</Link>}
        </nav>
        <div className="nav-actions">
          {!user && <Link className="nav-login" to="/login">Log in</Link>}
          <Link className="button button-small" to={user ? '/dashboard' : '/signup'}>{user ? 'Dashboard' : 'Get started'}</Link>
          <button type="button" className="menu-button" aria-expanded={open} aria-controls="main-menu" aria-label="Menu" onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}
