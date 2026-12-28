/** Returns an object of error messages, keyed by field. An empty object means the form is valid. */
export function validateAuth(values, { signup, role }) {
  const errors = {}
  if (signup && !values.name.trim()) errors.name = 'Enter your full name'
  if (signup && role === 'employer' && !values.company.trim()) errors.company = 'Enter your company name'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter an email like name@example.com'
  if (!values.password) errors.password = 'Enter your password'
  else if (signup && values.password.length < 8) errors.password = 'Use at least 8 characters'
  return errors
}
