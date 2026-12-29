import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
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
  const [checked, setChecked] = useState(false)

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      setValues({ ...values, [name]: e.target.value })
      setErrors({ ...errors, [name]: undefined })
      setChecked(false)
    },
  })

  const strength = passwordStrength(values.password)

  const submit = (e) => {
    e.preventDefault()
    const found = validateAuth(values, { signup, role })
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) e.currentTarget.elements[first].focus()
    // TODO (Week 4): send to POST /api/auth/signup or /api/auth/login once the backend exists.
    setChecked(!first)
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
                    onChange={() => { setParams({ role: option }, { replace: true }); setErrors({}); setChecked(false) }} />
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
          <button type="submit" className="button">{signup ? 'Create account' : 'Log in'} <Arrow /></button>
          <p className="auth-status" role="status">
            {checked && 'Your details look right. Accounts are not saved yet because the server is the next part to be built.'}
          </p>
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
