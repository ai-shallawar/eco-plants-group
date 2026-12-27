import 'server-only'

/** An enquiry as the HQ dashboard takes it. `facts` are the other answers, as [question, answer]. */
export type HqEnquiry = {
  name: unknown
  phone?: unknown
  email?: unknown
  /** Customer type in HQ, when the form says so. */
  type?: string
  wants: string
  facts?: [string, unknown][]
  message?: unknown
  address?: unknown
  /** A booked site visit, "YYYY-MM-DDTHH:mm" in India time. */
  visit?: string
  trail?: object
}

/** Their visits, from someone who accepted cookies, with the device and the approximate city of this request. HQ checks every part. */
export function trailOf(req: Request, sent: unknown): object | undefined {
  if (!sent || typeof sent !== 'object' || JSON.stringify(sent).length > 6000) return undefined
  let city = ''
  try {
    city = decodeURIComponent(req.headers.get('x-vercel-ip-city') ?? '')
  } catch {}
  return { ...sent, city, device: deviceOf(req.headers.get('user-agent') ?? '') }
}

const DEVICES: [RegExp, string][] = [
  [/iphone/i, 'iPhone'],
  [/ipad/i, 'iPad'],
  [/android.*mobi/i, 'Android phone'],
  [/android|tablet/i, 'Android tablet'],
  [/windows/i, 'Windows computer'],
  [/macintosh/i, 'Mac'],
]
/** The kind of device. Browsers hide the exact model, and an iPad can look like a Mac. */
const deviceOf = (ua: string) => DEVICES.find(([re]) => re.test(ua))?.[1] ?? 'Computer'

/**
 * Puts an enquiry in the HQ dashboard as a lead. Never throws: the email is the main copy, this runs next to it.
 * Vercel hands every request a signed pass that proves which website this is, so there is no password to keep.
 */
export async function sendToHq(req: Request, enquiry: HqEnquiry): Promise<boolean> {
  const hq = process.env.NEXT_PUBLIC_HQ_URL
  const pass = req.headers.get('x-vercel-oidc-token') ?? (process.env.NODE_ENV === 'development' ? 'dev-eco' : '')
  if (!hq || !pass) {
    if (process.env.NODE_ENV === 'production') console.error('Enquiry not sent to HQ:', hq ? 'no Vercel pass' : 'NEXT_PUBLIC_HQ_URL is not set')
    return false
  }
  try {
    const res = await fetch(`${hq}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${pass}` },
      body: JSON.stringify(enquiry),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) throw new Error(`HQ answered ${res.status}`)
    return true
  } catch (e) {
    console.error('Enquiry not sent to HQ:', e instanceof Error ? e.message : e)
    return false
  }
}
