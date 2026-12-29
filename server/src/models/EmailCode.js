import mongoose from 'mongoose'

const emailCodeSchema = new mongoose.Schema({
  // One code per person: asking for a new one replaces the old one.
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, required: true },
  // MongoDB deletes each code soon after this time.
  expiresAt: { type: Date, required: true, expires: 0 },
})

export default mongoose.model('EmailCode', emailCodeSchema)
