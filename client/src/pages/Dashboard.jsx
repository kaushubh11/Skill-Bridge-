import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

const content = {
  candidate: {
    kicker: 'Graduate account',
    lead: 'Your account is ready. This is where your CV, matches and interviews will appear.',
    next: ['Upload your CV', 'See your skill gaps', 'Practise interviews'],
  },
  employer: {
    kicker: 'Employer account',
    lead: 'Your account is ready. This is where your jobs and shortlists will appear.',
    next: ['Post a job', 'Set the match score', 'Review your shortlist'],
  },
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [error, setError] = useState('')
  if (user === undefined) return <main className="dashboard" aria-busy="true" />
  if (!user) return <Navigate to="/login" replace />

  const { kicker, lead, next } = content[user.role]
  return (
    <main className="dashboard">
      <header className="between">
        <Link className="wordmark" to="/">SkillBridge</Link>
        <button type="button" className="button button-small" onClick={() => logout().catch((e) => setError(e.message))}>Log out</button>
      </header>
      {error && <p className="auth-status is-error" role="alert">{error}</p>}
      <span className="kicker">{user.companyName ? `${kicker} · ${user.companyName}` : kicker}</span>
      <h1>Welcome, <em>{user.name.split(' ')[0]}</em></h1>
      <p className="lead">{lead}</p>
      <ul>
        {next.map((item) => <li key={item}><h2>{item}</h2><span className="chip">Coming soon</span></li>)}
      </ul>
    </main>
  )
}
