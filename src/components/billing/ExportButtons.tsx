'use client'

import { useState } from 'react'

const PAGE_WIDTH = 794 // A4 at 96 dpi

/** Render the document element to a canvas at A4 width, crisp enough to print. */
async function renderCanvas(elementId: string) {
  const node = document.getElementById(elementId)
  if (!node) throw new Error('Document not found')
  const { toCanvas } = await import('html-to-image')
  return toCanvas(node, {
    pixelRatio: 2,
    width: PAGE_WIDTH,
    backgroundColor: '#ffffff',
    style: { width: `${PAGE_WIDTH}px`, maxWidth: `${PAGE_WIDTH}px`, margin: '0' },
    cacheBust: true,
  })
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** Build an A4 PDF from the canvas, splitting tall documents across pages. */
async function canvasToPdf(canvas: HTMLCanvasElement) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const pageW = 210
  const pageH = 297
  const pxPerPage = Math.floor((canvas.width * pageH) / pageW)
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
  // A row is "blank" when every pixel is near-white, so a page break there never cuts through text.
  const blankRow = (row: number) => {
    const start = row * canvas.width * 4
    for (let i = start; i < start + canvas.width * 4; i += 4) {
      if (pixels[i] < 235 || pixels[i + 1] < 235 || pixels[i + 2] < 235) return false
    }
    return true
  }
  const breakAt = (y: number) => {
    const ideal = y + pxPerPage
    if (ideal >= canvas.height) return canvas.height
    for (let r = ideal; r > ideal - pxPerPage * 0.25; r--) if (blankRow(r)) return r
    return ideal
  }
  const slice = document.createElement('canvas')
  slice.width = canvas.width
  for (let y = 0, page = 0; y < canvas.height; page++) {
    const end = breakAt(y)
    const h = end - y
    slice.height = h
    const ctx = slice.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, slice.width, h)
    ctx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h)
    if (page > 0) pdf.addPage()
    pdf.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pageW, (h * pageW) / canvas.width)
    y = end
  }
  return pdf.output('blob')
}

export function ExportButtons({
  elementId = 'bill-doc',
  filename,
  compact = false,
}: {
  elementId?: string
  filename: string
  compact?: boolean
}) {
  const [busy, setBusy] = useState<'' | 'pdf' | 'img' | 'share'>('')
  const [error, setError] = useState('')

  async function run(kind: 'pdf' | 'img' | 'share') {
    setBusy(kind)
    setError('')
    try {
      const canvas = await renderCanvas(elementId)
      if (kind === 'img') {
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
        if (blob) save(blob, `${filename}.png`)
        return
      }
      const pdf = await canvasToPdf(canvas)
      if (kind === 'share') {
        const file = new File([pdf], `${filename}.pdf`, { type: 'application/pdf' })
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: filename })
          return
        }
      }
      save(pdf, `${filename}.pdf`)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError('Could not create the file. Please try again.')
    } finally {
      setBusy('')
    }
  }

  const btn = 'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition disabled:opacity-60'
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => run('pdf')} disabled={!!busy} className={`${btn} bg-forest text-cream hover:bg-forest-deep`}>
          {busy === 'pdf' ? 'Preparing…' : '⬇ Download PDF'}
        </button>
        {!compact && (
          <>
            <button type="button" onClick={() => run('img')} disabled={!!busy} className={`${btn} border border-forest/20 bg-white text-forest`}>
              {busy === 'img' ? 'Preparing…' : 'Download image'}
            </button>
            <button type="button" onClick={() => run('share')} disabled={!!busy} className={`${btn} border border-forest/20 bg-white text-forest md:hidden`}>
              {busy === 'share' ? 'Preparing…' : 'Share PDF'}
            </button>
          </>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  )
}
