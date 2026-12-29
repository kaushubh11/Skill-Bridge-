import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'

Element.prototype.scrollIntoView = () => {}
const open = (path = '/') => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
afterEach(cleanup)

// Stands in for the server. Tests set `replies` to choose what each address answers.
let replies, sent
beforeEach(() => {
  replies = {}
  sent = []
  globalThis.fetch = async (url, options) => {
    if (options) sent.push([url, JSON.parse(options.body)])
    const [status, data] = replies[url] ?? [200, { user: null }]
    return { ok: status < 400, status, json: async () => data }
  }
})
const person = { id: '1', name: 'Test Person', email: 'test@example.com', role: 'candidate' }

test('practising Docker closes the gap and raises the score', async () => {
  open()
  expect(screen.getByText('Gap · Docker')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: '+ Practise Docker' }))
  expect(screen.queryByText('Gap · Docker')).toBeNull()
  expect(screen.getAllByText('92').length).toBe(1)
})

test('raising the threshold moves candidates below it', () => {
  open()
  expect(screen.getAllByText('Below threshold').length).toBe(1)
  fireEvent.change(screen.getByRole('slider'), { target: { value: '88' } })
  expect(screen.getAllByText('Below threshold').length).toBe(3)
})

test('the employer button opens sign up with the employer role', async () => {
  open()
  await userEvent.click(screen.getByRole('link', { name: /I'm an employer/ }))
  expect(screen.getByLabelText('An employer').checked).toBe(true)
  expect(screen.getByLabelText('Company name')).toBeTruthy()
})

test('sign up reports missing and wrong details, then creates the account', async () => {
  replies['/api/auth/signup'] = [201, { user: person }]
  open('/signup')
  await userEvent.click(screen.getByRole('button', { name: /Create account/ }))
  expect(screen.getByText('Enter your full name')).toBeTruthy()
  await userEvent.type(screen.getByLabelText('Full name'), 'Test Person')
  await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'short')
  await userEvent.click(screen.getByRole('button', { name: /Create account/ }))
  expect(screen.getByText('Use at least 8 characters')).toBeTruthy()
  await userEvent.type(screen.getByLabelText('Password'), '-but-longer')
  await userEvent.click(screen.getByRole('button', { name: /Create account/ }))
  expect(await screen.findByRole('heading', { name: 'Welcome, Test' })).toBeTruthy()
  expect(sent).toEqual([['/api/auth/signup', { role: 'candidate', name: 'Test Person', email: 'test@example.com', password: 'short-but-longer' }]])
})

test('choosing another job shows the skills for that job', async () => {
  open()
  await userEvent.click(screen.getByRole('button', { name: 'Data' }))
  expect(screen.getByText('Python')).toBeTruthy()
  expect(screen.queryByText('CI/CD')).toBeNull()
})

test('opening a candidate explains the score', async () => {
  open()
  const candidate = screen.getByRole('button', { name: /Mina T/ })
  await userEvent.click(candidate)
  expect(candidate.getAttribute('aria-expanded')).toBe('true')
})

test('the password can be shown and hidden', async () => {
  open('/login')
  await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
  expect(screen.getByLabelText('Password').type).toBe('text')
  await userEvent.click(screen.getByRole('button', { name: 'Hide password' }))
  expect(screen.getByLabelText('Password').type).toBe('password')
})

test('a refused login shows why', async () => {
  replies['/api/auth/login'] = [401, { message: 'Email or password is incorrect' }]
  open('/login')
  await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'wrong')
  await userEvent.click(screen.getByRole('button', { name: /Log in/ }))
  expect(await screen.findByText('Email or password is incorrect')).toBeTruthy()
})

test('an email that is taken is shown on the email field', async () => {
  replies['/api/auth/signup'] = [409, { errors: { email: 'An account with this email already exists' } }]
  open('/signup')
  await userEvent.type(screen.getByLabelText('Full name'), 'Test Person')
  await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'long-enough')
  await userEvent.click(screen.getByRole('button', { name: /Create account/ }))
  expect(await screen.findByText('An account with this email already exists')).toBeTruthy()
})

test('the dashboard needs a login, and logging out leaves it', async () => {
  open('/dashboard')
  expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy()
  cleanup()
  replies['/api/auth/me'] = [200, { user: person }]
  open('/dashboard')
  await userEvent.click(await screen.findByRole('button', { name: 'Log out' }))
  expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy()
})

describe('with motion allowed', () => {
  const original = window.matchMedia
  beforeEach(() => { window.matchMedia = (query) => ({ ...original(query), matches: false }) })
  afterEach(() => { window.matchMedia = original })

  test('the intro covers the home page until it is skipped', async () => {
    open()
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Skip intro' }))
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy()
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Skip intro' })).toBeNull(), { timeout: 2000 })
  })

  test('the intro does not play on other pages', () => {
    open('/login')
    expect(screen.queryByRole('button', { name: 'Skip intro' })).toBeNull()
  })
})
