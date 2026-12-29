import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'

Element.prototype.scrollIntoView = () => {}
const open = (path = '/') => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
afterEach(cleanup)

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

test('sign up reports missing and wrong details, then accepts good ones', async () => {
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
  expect(screen.getByText(/Your details look right/)).toBeTruthy()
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
