/* Makes the PDF or picture in the browser. The same file as in the Eco Plants site: see doc.ts. */
const A4_WIDTH = 794 // A4 at 96 dpi

/** Draws the document at A4 width, crisp enough to print. A copy is laid out off screen, so a phone makes the same file as a computer. */
async function draw(source: HTMLElement) {
  const { toCanvas } = await import('html-to-image')
  const room = document.createElement('div')
  room.style.cssText = `position:fixed;left:-9999px;top:0;width:${A4_WIDTH}px`
  const page = source.cloneNode(true) as HTMLElement
  room.append(page)
  source.after(room)
  try {
    await Promise.all([...page.querySelectorAll('img')].map((i) => i.decode()))
    return await toCanvas(page, { pixelRatio: 2, width: A4_WIDTH, backgroundColor: '#ffffff' })
  } finally {
    room.remove()
  }
}

/** Cuts the drawing into A4 pages, at an empty row so no line of text is split. Longer documents get a page number. */
async function toPdf(canvas: HTMLCanvasElement, name: string) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const [pageW, pageH] = [210, 297]
  const [top, bottom] = [12, 14] // margins in mm where a page continues
  const rows = (mm: number) => Math.floor((canvas.width * mm) / pageW)
  const px = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
  const isEmpty = (row: number) => {
    const from = row * canvas.width * 4
    for (let i = from; i < from + canvas.width * 4; i += 4) if (px[i] < 235 || px[i + 1] < 235 || px[i + 2] < 235) return false
    return true
  }
  const cutAfter = (y: number) => {
    const start = y > 0 ? top : 0
    if (y + rows(pageH - start) >= canvas.height) return canvas.height
    const full = y + rows(pageH - start - bottom)
    for (let r = full; r > full - rows(pageH * 0.25); r--) if (isEmpty(r)) return r
    return full
  }
  const slice = document.createElement('canvas')
  slice.width = canvas.width
  for (let y = 0; y < canvas.height;) {
    const end = cutAfter(y)
    slice.height = end - y
    const ctx = slice.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, slice.width, slice.height)
    ctx.drawImage(canvas, 0, -y)
    if (y > 0) pdf.addPage()
    pdf.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', 0, y > 0 ? top : 0, pageW, (slice.height * pageW) / canvas.width)
    y = end
  }
  const pages = pdf.getNumberOfPages()
  pdf.setFontSize(8).setTextColor(85, 100, 90)
  for (let p = 1; pages > 1 && p <= pages; p++) pdf.setPage(p).text(`${name}, page ${p} of ${pages}`, pageW - 12.7, pageH - 6, { align: 'right' })
  return pdf.output('blob')
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export type FileKind = 'pdf' | 'image' | 'share'
/** `source` holds the document (.bill). */
export async function exportDoc(source: HTMLElement, name: string, kind: FileKind) {
  const canvas = await draw(source.querySelector<HTMLElement>('.billBox')!)
  if (kind === 'image') {
    const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
    if (!png) throw new Error('No image')
    return download(png, `${name}.png`)
  }
  const pdf = await toPdf(canvas, name)
  const file = new File([pdf], `${name}.pdf`, { type: 'application/pdf' })
  if (kind === 'share' && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file], title: name })
  download(pdf, `${name}.pdf`)
}
