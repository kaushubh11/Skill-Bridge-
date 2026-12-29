import nodemailer from 'nodemailer'

let transport

/** Emails a verification code through Gmail. */
export async function sendCodeEmail({ to, name, code }) {
  const { GMAIL_USER, GMAIL_APP_PASSWORD, NODE_ENV } = process.env
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    if (NODE_ENV === 'production') throw new Error('Set GMAIL_USER and GMAIL_APP_PASSWORD to send emails')
    console.log(`Gmail is not set up, so no email was sent. The code for ${to} is ${code}`)
    return
  }
  transport ??= nodemailer.createTransport({
    service: 'gmail',
    // Google shows app passwords with spaces, which are not part of the password.
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD.replaceAll(' ', '') },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  })
  await transport.sendMail({
    from: { name: 'SkillBridge', address: GMAIL_USER },
    to: { name, address: to },
    subject: 'Your SkillBridge code',
    text: `Hi ${name},\n\nYour SkillBridge code is ${code}\n\nIt works once and expires in 10 minutes. If you did not sign up, you can ignore this email.`,
  })
}
