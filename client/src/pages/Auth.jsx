import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import Bridge from '../components/Bridge.jsx'
import { Arrow } from '../components/Icons.jsx'
import { validateAuth } from './validateAuth.js'

const pitch = {
  graduate: ['See where you stand, then ', 'close the gap.'],
  employer: ['Meet people who are ', 'ready to work.'],
}

const strengthLabels = ['Too short', 'Fair', 'Good', 'Strong']

/** 0 to 3. Anything under the 8 character minimum scores 0. */
function passwordStrength(password) {
  if (password.length < 8) return 0
  const mixed = /[a-z]/.test(password) && /[A-Z]/.test(password) && /[\d\W]/.test(password)
  return 1 + (password.length >= 12) + mixed
}

function Field({ label, name, error, hint, type = 'text', ...input }) {
  const [visible, setVisible] = useState(false)
  const note = error || hint
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <div className="control">
        <input id={name} name={name} type={visible ? 'text' : type} aria-invalid={Boolean(error)} aria-describedby={note ? `${name}-note` : undefined} {...input} />
        {type === 'password' && (
          <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {note && <small id={`${name}-note`}>{note}</small>}
    </div>
  )
}

export default function Auth({ mode }) {
  const signup = mode === 'signup'
  const [params, setParams] = useSearchParams()
  const role = params.get('role') === 'employer' ? 'employer' : 'graduate'
  const [values, setValues] = useState({ name: '', company: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [sending, setSending] = useState(false)
  const auth = useAuth()

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      setValues({ ...values, [name]: e.target.value })
      setErrors({ ...errors, [name]: undefined })
      setFailure('')
    },
  })

  const strength = passwordStrength(values.password)

  // Also moves people on once they have signed up or logged in.
  if (auth.user) return <Navigate to="/dashboard" replace />

  const showErrors = (form, found) => {
    setErrors(found)
    form.elements[Object.keys(found)[0]]?.focus()
  }

  const submit = async (e) => {
    e.preventDefault()
    if (sending) return
    const form = e.currentTarget
    const found = validateAuth(values, { signup, role })
    showErrors(form, found)
    if (Object.keys(found).length) return
    setSending(true)
    setFailure('')
    try {
      const { name, company, email, password } = values
      // The database calls graduates "candidates".
      if (signup) await auth.signup({ role: role === 'employer' ? role : 'candidate', name, email, password, ...(role === 'employer' && { company }) })
      else await auth.login({ email, password })
    } catch (error) {
      if (error.fields) showErrors(form, error.fields)
      else setFailure(error.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <main className={`auth auth-${role}`}>
      <section className="auth-form">
        <Link className="wordmark" to="/">SkillBridge</Link>
        <form onSubmit={submit} noValidate>
          <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
          {signup && (
            <fieldset className="roles">
              <legend>I am joining as</legend>
              {['graduate', 'employer'].map((option) => (
                <label key={option}>
                  <input type="radio" name="role" checked={role === option}
                    onChange={() => { setParams({ role: option }, { replace: true }); setErrors({}); setFailure('') }} />
                  <span>{option === 'graduate' ? 'A graduate' : 'An employer'}</span>
                </label>
              ))}
            </fieldset>
          )}
          {signup && <Field label="Full name" autoComplete="name" {...field('name')} />}
          {signup && role === 'employer' && <Field label="Company name" autoComplete="organization" {...field('company')} />}
          <Field label="Email" type="email" autoComplete="email" {...field('email')} />
          <Field label="Password" type="password" autoComplete={signup ? 'new-password' : 'current-password'}
            hint={signup ? 'At least 8 characters' : undefined} {...field('password')} />
          {signup && values.password && (
            <div className="strength" data-level={strength}>
              <span aria-hidden="true"><i /><i /><i /><i /></span>
              <small role="status">{strengthLabels[strength]}</small>
            </div>
          )}
          <button type="submit" className="button" aria-disabled={sending}>{sending ? 'One moment…' : signup ? 'Create account' : 'Log in'} <Arrow /></button>
          <p className="auth-status is-error" role="alert">{failure}</p>
          <p className="auth-switch">
            {signup ? 'Already have an account? ' : 'New to SkillBridge? '}
            <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create an account'}</Link>
          </p>
        </form>
      </section>
      <aside className="auth-side in-view">
        <p key={role}>{pitch[role][0]}<em>{pitch[role][1]}</em></p>
        <Bridge />
      </aside>
    </main>
  )
}
