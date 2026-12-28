import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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
