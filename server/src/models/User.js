import mongoose from 'mongoose'

export const ROLES = ['candidate', 'employer']

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  // Left out of every query unless asked for with .select('+passwordHash').
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ROLES, required: true },
  emailVerified: { type: Boolean, default: false },
  // Goes up at every log out. Tokens carrying an older number stop working.
  tokenVersion: { type: Number, default: 0 },
  profile: {
    companyName: { type: String, trim: true, required() { return this.role === 'employer' } },
  },
}, { timestamps: true })

/** The only user details that are sent to the browser. */
userSchema.methods.toPublic = function toPublic() {
  return { id: this.id, name: this.name, email: this.email, role: this.role, emailVerified: this.emailVerified, companyName: this.profile?.companyName }
}

export default mongoose.model('User', userSchema)
