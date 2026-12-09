import 'server-only'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import nodemailer, { type SendMailOptions } from 'nodemailer'

/*
 * One email sender for the whole site (enquiries, bookings).
 * Env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_NAME, TO_EMAIL.
 * In local development without SMTP_USER, emails are written to .dev-outbox/ instead of being sent.
 */

const SMTP_USER = process.env.SMTP_USER || ''
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587')
const FROM_NAME = process.env.FROM_NAME || 'Eco Plants Group'

/** Where owner notifications go. */
export const OWNER_EMAIL = process.env.TO_EMAIL || 'info@ecoplantsgroup.in, ecoplantsgroup@gmail.com'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: SMTP_PORT,
  secure: SMTP_PORT === 465,
  auth: { user: SMTP_USER, pass: process.env.SMTP_PASS || '' },
})

/** Escape text for HTML emails. */
export const esc = (v: unknown) =>
  String(v ?? '')
    .slice(0, 2000)
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Strip line breaks so user text can't inject email headers. */
export const oneLine = (v: unknown, max = 120) => String(v ?? '').replace(/[\r\n]+/g, ' ').slice(0, max)

export async function sendMail(opts: Omit<SendMailOptions, 'from'>) {
  const mail = { from: `"${FROM_NAME}" <${SMTP_USER}>`, ...opts }
  if (!SMTP_USER) {
    if (process.env.NODE_ENV === 'production') throw new Error('Email is not configured (SMTP_USER).')
    const dir = path.join(process.cwd(), '.dev-outbox')
    await fs.mkdir(dir, { recursive: true })
    const file = path.join(dir, `${Date.now()}-${String(opts.subject).replace(/[^a-z0-9]+/gi, '-').slice(0, 50)}.html`)
    const head = `<pre style="background:#eee;padding:8px;font-size:12px">To: ${esc(opts.to)}\nReply-To: ${esc(opts.replyTo ?? '')}\nSubject: ${esc(opts.subject)}\nAttachments: ${esc((opts.attachments ?? []).map((a) => a.filename).join(', ') || (opts.icalEvent ? 'invite.ics' : '—'))}</pre>`
    await fs.writeFile(file, head + (opts.html ?? ''))
    console.log(`[dev mail] ${opts.subject} → ${opts.to} (saved to ${path.relative(process.cwd(), file)})`)
    return
  }
  await transporter.sendMail(mail)
}
