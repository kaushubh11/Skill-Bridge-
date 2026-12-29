import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

/** Calls the API. Failed requests throw an error that may carry one message per form field in `fields`. */
async function api(path, body) {
  let res
  try {
    res = await fetch(`/api${path}`, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  } catch {
    throw new Error('Could not reach SkillBridge. Check your connection and try again.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.message ?? 'SkillBridge is not responding. Please try again soon.'), { fields: data.errors })
  return data
}

/** `user` is undefined until the server has answered, then the logged in person or null. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState()

  useEffect(() => {
    // A login that finishes first must not be overwritten by this answer.
    const settle = (found) => setUser((current) => (current === undefined ? found : current))
    api('/auth/me').then((data) => settle(data.user ?? null), () => settle(null))
  }, [])

  const value = useMemo(() => ({
    user,
    signup: async (details) => setUser((await api('/auth/signup', details)).user),
    login: async (details) => setUser((await api('/auth/login', details)).user),
    logout: async () => { await api('/auth/logout', {}); setUser(null) },
  }), [user])

  return <AuthContext value={value}>{children}</AuthContext>
}
