import bcrypt from 'bcrypt'
import { Router } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { issueCode, useCode } from '../emailCodes.js'
import { endLogin, requireRole, startLogin } from '../middleware/auth.js'
import User, { ROLES } from '../models/User.js'

const HASH_ROUNDS = 12
const MINUTE_MS = 60 * 1000

// Compared against when no account matches, so response time does not reveal which emails exist.
const dummyHash = bcrypt.hashSync('no account has this password', HASH_ROUNDS)

const email = z.string().trim().toLowerCase().max(254).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter an email like name@example.com')
const loginInput = z.object({ email, password: z.string().min(1, 'Enter your password') })
const signupInput = z.object({
  role: z.enum(ROLES),
  name: z.string().trim().min(1, 'Enter your full name').max(100, 'Use at most 100 characters'),
  company: z.string().trim().max(150, 'Use at most 150 characters').optional(),
  email,
  // bcrypt only reads the first 72 bytes, so longer passwords are refused rather than cut short.
  password: z.string().min(8, 'Use at least 8 characters').refine((p) => Buffer.byteLength(p) <= 72, 'Use a shorter password'),
}).refine((v) => v.role !== 'employer' || v.company, { path: ['company'], message: 'Enter your company name' })

const codeInput = z.object({ code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code') })

/** Checks the request body and answers with one message per field if it is wrong. */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body)
  if (!result.success) {
    const errors = {}
    for (const { path, message } of result.error.issues) errors[path[0] ?? 'form'] ??= message
    return res.status(400).json({ message: 'Check your details', errors })
  }
  req.input = result.data
  next()
}

const limiter = (options) => rateLimit({ standardHeaders: 'draft-8', legacyHeaders: false, ...options })

/** Each limit is a number of requests from one network: many people can share one, such as a college Wi-Fi. */
export default function authRoutes({ accountFailures = 10, networkFailures = 100, newAccounts = 20, codeEmails = 5, sendCode }) {
  const router = Router()
  const failures = { windowMs: 15 * MINUTE_MS, skipSuccessfulRequests: true, message: { message: 'Too many attempts. Try again in 15 minutes.' } }
  const limitNetwork = limiter({ ...failures, limit: networkFailures })
  // Counts each email separately, so one person's mistakes do not lock out others on the same network.
  // The network is part of the key, so nobody can lock an account from somewhere else.
  const limitAccount = limiter({
    ...failures,
    limit: accountFailures,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)} ${req.input.email}`,
  })
  const limitNewAccounts = limiter({
    windowMs: 60 * MINUTE_MS,
    limit: newAccounts,
    skipFailedRequests: true,
    message: { message: 'Too many new accounts from this network. Try again in an hour.' },
  })

  const limitCodeEmails = limiter({
    windowMs: 60 * MINUTE_MS,
    limit: codeEmails,
    skipFailedRequests: true,
    keyGenerator: (req) => req.user.id,
    message: { message: 'Too many codes sent. Try again in an hour.' },
  })

  router.post('/signup', limitNetwork, limitNewAccounts, validate(signupInput), async (req, res) => {
    const { name, email, password, role, company } = req.input
    const passwordHash = await bcrypt.hash(password, HASH_ROUNDS)
    try {
      const user = await User.create({ name, email, passwordHash, role, profile: role === 'employer' ? { companyName: company } : {} })
      startLogin(res, user)
      // The account is ready even if the email fails. The person can ask for another code.
      await issueCode(user, sendCode).catch((error) => console.error('Could not send a code:', error.message))
      res.status(201).json({ user: user.toPublic() })
    } catch (error) {
      if (error.code !== 11000) throw error
      res.status(409).json({ message: 'Check your details', errors: { email: 'An account with this email already exists' } })
    }
  })

  router.post('/login', limitNetwork, validate(loginInput), limitAccount, async (req, res) => {
    const user = await User.findOne({ email: req.input.email }).select('+passwordHash')
    const matches = await bcrypt.compare(req.input.password, user?.passwordHash ?? dummyHash)
    if (!user || !matches) return res.status(401).json({ message: 'Email or password is incorrect' })
    startLogin(res, user)
    res.json({ user: user.toPublic() })
  })

  // Someone who has already verified, perhaps in another tab, has nothing left to do.
  const skipVerified = (req, res, next) => (req.user.emailVerified ? res.json({ user: req.user.toPublic() }) : next())

  router.post('/verify', limitNetwork, requireRole(), skipVerified, validate(codeInput), async (req, res) => {
    if (!await useCode(req.user, req.input.code)) {
      return res.status(400).json({ message: 'Check your code', errors: { code: 'This code is wrong or has expired. Try again or ask for a new one.' } })
    }
    req.user.emailVerified = true
    await req.user.save()
    res.json({ user: req.user.toPublic() })
  })

  router.post('/verify/resend', limitNetwork, requireRole(), skipVerified, limitCodeEmails, async (req, res) => {
    let sent
    try {
      sent = await issueCode(req.user, sendCode)
    } catch (error) {
      console.error('Could not send a code:', error.message)
      return res.status(502).json({ message: 'The email could not be sent. Please try again soon.' })
    }
    if (!sent) return res.status(429).json({ message: 'Wait a minute before asking for another code.' })
    res.status(204).end()
  })

  // Cancels every token this person has, so they are logged out on all their devices.
  router.post('/logout', async (req, res) => {
    if (req.user) await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } })
    endLogin(res)
    res.status(204).end()
  })

  // Answers null rather than an error, because visitors who are not logged in ask this too.
  router.get('/me', (req, res) => res.json({ user: req.user?.toPublic() ?? null }))

  return router
}
