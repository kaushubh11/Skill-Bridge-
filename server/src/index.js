import mongoose from 'mongoose'
import { createApp } from './app.js'
import EmailCode from './models/EmailCode.js'
import User from './models/User.js'

const { MONGODB_URI, JWT_SECRET = '', PORT = 5000, NODE_ENV, GMAIL_USER, GMAIL_APP_PASSWORD } = process.env
if (!MONGODB_URI || JWT_SECRET.length < 32) {
  console.error('Set MONGODB_URI and a JWT_SECRET of at least 32 characters in server/.env. See .env.example.')
  process.exit(1)
}
if (NODE_ENV === 'production' && !(GMAIL_USER && GMAIL_APP_PASSWORD)) {
  console.error('Set GMAIL_USER and GMAIL_APP_PASSWORD, or nobody can verify their email. See .env.example.')
  process.exit(1)
}

try {
  await mongoose.connect(MONGODB_URI, { dbName: 'skillbridge', serverSelectionTimeoutMS: 10000 })
  await Promise.all([User.init(), EmailCode.init()]) // Builds the indexes that keep emails and codes unique.
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message)
  process.exit(1)
}
createApp().listen(PORT, () => console.log(`SkillBridge API on http://localhost:${PORT}, connected to MongoDB`))
