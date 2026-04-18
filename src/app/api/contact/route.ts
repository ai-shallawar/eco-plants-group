import { NextRequest } from 'next/server'
import nodemailer from 'nodemailer'

// Email configuration from environment variables
const TO_EMAIL = process.env.TO_EMAIL || 'majairoidu@gmail.com'
const SMTP_USER = process.env.SMTP_USER || 'majairoidu@gmail.com'
const SMTP_PASS = process.env.SMTP_PASS || ''
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com'
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587')
const FROM_NAME = process.env.FROM_NAME || 'Eco Plants Group'

// Create SMTP transporter
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, phone, email, projectType, areaSqFt, message } = body

    // Validate required fields
    if (!name || !phone) {
      return Response.json(
        { error: 'Name and phone are required' },
        { status: 400 },
      )
    }

    // Build email content
    const subject = `New Quote Request from ${name}`

    // Create HTML email body
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Contact Form Submission</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #059623; border-bottom: 2px solid #059623; padding-bottom: 10px;">
            🌿 New Quote Request
          </h1>

          <div style="background: #f8faf8; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
            <h2 style="color: #16a637; margin-top: 0;">Request Details</h2>

            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Name:</strong></td>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Phone:</strong></td>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;">
                  <a href="tel:${phone}" style="color: #059623;">${phone}</a>
                </td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Email:</strong></td>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;">${email || 'Not provided'}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Project Type:</strong></td>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;">
                  ${projectType ? projectType.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) : 'Not specified'}
                </td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Area (sqft):</strong></td>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;">${areaSqFt || 'Not specified'}</td>
              </tr>
            </table>
          </div>

          ${
            message
              ? `
          <div style="background: #fff; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="color: #16a637; margin-top: 0;">Message</h3>
            <div style="background: #f8faf8; padding: 15px; border-radius: 5px; white-space: pre-wrap;">
              ${message}
            </div>
          </div>
          `
              : ''
          }

          <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

          <div style="text-align: center; color: #666; font-size: 14px;">
            <p>Form submitted on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Calcutta' })}</p>
            <p>From: Eco Plants Group Website</p>
          </div>
        </div>
      </body>
      </html>
    `

    // Send email using SMTP
    const info = await transporter.sendMail({
      from: `"${FROM_NAME}" <${SMTP_USER}>`,
      to: TO_EMAIL,
      subject: subject,
      html: htmlContent,
    })

    console.log('Email sent:', info.messageId)

    return Response.json(
      {
        success: true,
        message: 'Message sent successfully',
        messageId: info.messageId,
      },
      { status: 200 },
    )
  } catch (err) {
    console.error('Server error:', err)
    return Response.json(
      {
        error: 'Internal server error',
        details: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    )
  }
}
