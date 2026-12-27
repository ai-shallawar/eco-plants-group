'use client'

import { useState } from 'react'
import { exportDoc } from './export'

/** "Download PDF" for the document on this page. */
export function ExportButtons({ filename }: { filename: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function download() {
    setBusy(true)
    setError('')
    try {
      await exportDoc(document.getElementById('bill-doc')!, filename, 'pdf')
    } catch {
      setError('Could not create the file. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={download}
        disabled={busy}
        className="inline-flex items-center justify-center rounded-full bg-forest px-5 py-3 text-sm font-semibold text-cream transition hover:bg-forest-deep disabled:opacity-60"
      >
        {busy ? 'Preparing…' : 'Download PDF'}
      </button>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  )
}
