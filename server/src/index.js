import mongoose from 'mongoose'
import { createApp } from './app.js'
import User from './models/User.js'

const { MONGODB_URI, JWT_SECRET = '', PORT = 5000 } = process.env
if (!MONGODB_URI || JWT_SECRET.length < 32) {
  console.error('Set MONGODB_URI and a JWT_SECRET of at least 32 characters in server/.env. See .env.example.')
  process.exit(1)
}

try {
  await mongoose.connect(MONGODB_URI, { dbName: 'skillbridge', serverSelectionTimeoutMS: 10000 })
  await User.init() // Builds the index that keeps emails unique.
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message)
  process.exit(1)
}
createApp().listen(PORT, () => console.log(`SkillBridge API on http://localhost:${PORT}, connected to MongoDB`))
