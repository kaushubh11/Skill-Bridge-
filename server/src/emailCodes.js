import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import EmailCode from './models/EmailCode.js'

const MINUTE_MS = 60 * 1000
const MAX_ATTEMPTS = 5

// Six digits are quick to guess from a plain hash, so the server's secret is mixed in.
const hash = (user, code) => createHmac('sha256', process.env.JWT_SECRET).update(`email-code:${user.id}:${code}`).digest('hex')

/** Emails a new six-digit code. Returns false if one was sent less than a minute ago. */
export async function issueCode(user, sendCode) {
  const code = String(randomInt(1_000_000)).padStart(6, '0')
  const codeHash = hash(user, code)
  const now = Date.now()
  try {
    // A recent code does not match this filter, so MongoDB tries to add a second one and the unique index refuses it.
    await EmailCode.updateOne(
      { user: user._id, sentAt: { $lte: new Date(now - MINUTE_MS) } },
      { $set: { codeHash, attempts: 0, sentAt: new Date(now), expiresAt: new Date(now + 10 * MINUTE_MS) } },
      { upsert: true },
    )
  } catch (error) {
    if (error.code === 11000) return false
    throw error
  }
  try {
    await sendCode({ to: user.email, name: user.name, code })
  } catch (error) {
    // Nothing arrived, so let the person ask again without waiting.
    await EmailCode.deleteOne({ user: user._id, codeHash })
    throw error
  }
  return true
}

/** True if the code is right. Each code works once, for ten minutes and five tries. */
export async function useCode(user, code) {
  // The try is counted before checking, so many guesses at the same moment cannot get past the limit.
  const saved = await EmailCode.findOneAndUpdate(
    { user: user._id, expiresAt: { $gt: new Date() }, attempts: { $lt: MAX_ATTEMPTS } },
    { $inc: { attempts: 1 } },
  )
  if (!saved || !timingSafeEqual(Buffer.from(saved.codeHash), Buffer.from(hash(user, code)))) return false
  const { deletedCount } = await EmailCode.deleteOne({ _id: saved._id, codeHash: saved.codeHash })
  return deletedCount === 1
}
