import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { sendCodeEmail } from './email.js'
import { loadUser } from './middleware/auth.js'
import authRoutes from './routes/auth.js'

export function createApp({ limits, sendCode = sendCodeEmail } = {}) {
  const app = express()
  app.use(helmet())
  app.use(express.json({ limit: '20kb' }))
  app.use(cookieParser())

  app.get('/api/health', (req, res) => res.json({ ok: true }))
  app.use('/api', loadUser)
  app.use('/api/auth', authRoutes({ ...limits, sendCode }))

  app.use((req, res) => res.status(404).json({ message: 'Not found' }))
  // Express recognises error handlers by their four arguments.
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ message: 'The request could not be read' })
    console.error(error)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  })
  return app
}
