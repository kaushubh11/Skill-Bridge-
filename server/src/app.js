import express from 'express'
import helmet from 'helmet'

export function createApp() {
  const app = express()
  app.use(helmet())
  app.use(express.json({ limit: '20kb' }))

  app.get('/api/health', (req, res) => res.json({ ok: true }))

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
