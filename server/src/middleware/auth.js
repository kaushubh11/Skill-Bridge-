import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const COOKIE = 'token'
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

// httpOnly hides the token from page scripts. SameSite stops other sites from sending it with their requests.
const cookieOptions = () => ({ httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' })

export function startLogin(res, user) {
  const token = jwt.sign({ version: user.tokenVersion }, process.env.JWT_SECRET, { subject: user.id, expiresIn: '7d', algorithm: 'HS256' })
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: WEEK_MS })
}

export function endLogin(res) {
  res.clearCookie(COOKIE, cookieOptions())
}

/** Sets req.user from the login cookie, or null if there is no valid login. */
export async function loadUser(req, res, next) {
  req.user = null
  const token = req.cookies[COOKIE]
  if (token) {
    let claims
    try {
      claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    } catch {
      // Expired or altered.
    }
    // Read from the database so log outs, deleted accounts and role changes take effect at once.
    const user = claims && await User.findById(claims.sub)
    if (user && user.tokenVersion === claims.version) req.user = user
    else endLogin(res)
  }
  next()
}

/** Guards a route. With roles, only those roles may use it: requireRole('employer'). */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Log in to continue' })
    if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ message: 'Your account cannot do this' })
    next()
  }
}

/** Use after requireRole on routes that need a verified email, such as applying for or posting jobs. */
export function requireVerified(req, res, next) {
  if (!req.user.emailVerified) return res.status(403).json({ message: 'Verify your email to continue' })
  next()
}
