import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const alt = 'Eco Plants Group — Landscaping & bulk air-purifying plants, Bengaluru'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** The preview card shown when the link is shared on WhatsApp, LinkedIn, etc. */
export default async function Image() {
  const logo = await readFile(join(process.cwd(), 'public/brand/logo-butterfly.png'))
  const src = `data:image/png;base64,${logo.toString('base64')}`

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f7f5ee' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
            padding: 64,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <img src={src} width={110} height={105} alt="" />
            <div style={{ display: 'flex', fontSize: 60, color: '#1f3a2b', fontWeight: 700 }}>
              <span style={{ color: '#76b83b' }}>Eco</span>&nbsp;Plants&nbsp;
              <span style={{ color: '#76b83b' }}>Group</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {[
              ['LANDSCAPING', 'Villas · Hotels · Offices · Vertical gardens', '#1f3a2b', '#f7f5ee'],
              ['BULK PLANTS', 'Areca Palm & air-purifying plants, farm-direct', '#76b83b', '#142a1e'],
            ].map(([t, d, bg, fg]) => (
              <div
                key={t}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  background: bg,
                  color: fg,
                  borderRadius: 28,
                  padding: 36,
                }}
              >
                <div style={{ fontSize: 24, letterSpacing: 3, opacity: 0.8 }}>{t}</div>
                <div style={{ fontSize: 38, marginTop: 12, lineHeight: 1.2 }}>{d}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: '#7a6e66' }}>
            Bengaluru · Since 2007 · ecoplantsgroup.in
          </div>
        </div>
      </div>
    ),
    size,
  )
}
