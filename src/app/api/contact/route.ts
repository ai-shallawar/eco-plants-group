import { NextRequest } from 'next/server'
import nodemailer from 'nodemailer'

const TO_EMAIL = process.env.TO_EMAIL || 'info@ecoplantsgroup.in, ecoplantsgroup@gmail.com'
const SMTP_USER = process.env.SMTP_USER || ''
const SMTP_PASS = process.env.SMTP_PASS || ''
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com'
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587')
const FROM_NAME = process.env.FROM_NAME || 'Eco Plants Group'

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
})

const esc = (v: unknown) =>
  String(v ?? '')
    .slice(0, 2000)
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, phone, kind } = body

    // Spam trap filled in → pretend success, send nothing
    if (body.company_site) return Response.json({ success: true })

    if (!name || !phone) {
      return Response.json({ error: 'Name and phone are required' }, { status: 400 })
    }

    const isPlants = kind === 'plants'
    const rows: [string, unknown][] = isPlants
      ? [
          ['Plant', body.plant],
          ['Quantity', body.quantity],
        ]
      : [
          ['Type of space', body.projectType],
          ['Area (sq ft)', body.areaSqFt],
        ]

    const table = [['Name', name], ['Phone', phone], ...rows, ['Details', body.message]]
      .map(
        ([k, v]) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>${k}</strong></td><td style="padding:8px;border-bottom:1px solid #eee;white-space:pre-wrap">${esc(v) || '—'}</td></tr>`,
      )
      .join('')

    const subject = `${isPlants ? '🌿 Bulk plant enquiry' : '🏡 Landscaping enquiry'} — ${String(name).replace(/[\r\n]/g, ' ').slice(0, 80)}`
    const html = `<div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2 style="color:#1f3a2b">${esc(subject)}</h2>
      <table style="width:100%;border-collapse:collapse">${table}</table>
      <p style="color:#888;font-size:12px">Sent from ecoplantsgroup.in · ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
    </div>`

    await transporter.sendMail({ from: `"${FROM_NAME}" <${SMTP_USER}>`, to: TO_EMAIL, subject, html })
    return Response.json({ success: true })
  } catch (err) {
    console.error('Contact form error:', err)
    return Response.json({ error: 'Could not send message' }, { status: 500 })
  }
}
