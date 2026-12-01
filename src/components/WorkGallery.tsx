'use client'

import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { WORK, WORK_CATEGORY_LABELS, type WorkCategory, type WorkItem } from '@/lib/media'
import { AutoVideo } from './AutoVideo'
import { Reveal } from './Reveal'

const title = (w: WorkItem) => (w.kind === 'video' ? w.video.title : w.title)
const caption = (w: WorkItem) => (w.kind === 'video' ? w.video.caption : w.caption)

/** Filterable masonry of project photos and clips, with a full-screen viewer. */
export function WorkGallery() {
  const [filter, setFilter] = useState<WorkCategory | 'all'>('all')
  const [open, setOpen] = useState<number | null>(null)
  const items = WORK.filter((w) => filter === 'all' || w.category === filter)

  const step = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)),
    [items.length],
  )

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, step])

  const current = open === null ? null : items[open]

  return (
    <>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {(['all', ...Object.keys(WORK_CATEGORY_LABELS)] as const).map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={filter === c}
            onClick={() => setFilter(c as WorkCategory | 'all')}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === c ? 'bg-forest text-cream' : 'border border-forest/15 bg-white text-forest hover:border-leaf'
            }`}
          >
            {c === 'all' ? 'All work' : WORK_CATEGORY_LABELS[c as WorkCategory]}
          </button>
        ))}
      </div>

      <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {items.map((w, i) => (
          <Reveal key={`${filter}-${title(w)}`} delay={(i % 3) * 90} className="break-inside-avoid">
            <button
              onClick={() => setOpen(i)}
              className="group relative block w-full overflow-hidden rounded-3xl bg-forest text-left shadow-sm ring-1 ring-black/5"
              aria-label={`Open ${title(w)}`}
            >
              <div className="wipe">
                {w.kind === 'video' ? (
                  <AutoVideo
                    src={w.video.src}
                    poster={w.video.poster}
                    label={w.video.title}
                    className="aspect-[9/16] w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <Image
                    src={w.src}
                    alt={w.title}
                    width={w.w}
                    height={w.h}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="w-full transition duration-700 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/75 to-transparent p-5 pt-16 text-cream transition duration-500 group-hover:translate-y-0">
                <span className="text-xs font-semibold uppercase tracking-wider text-leaf">
                  {WORK_CATEGORY_LABELS[w.category]}
                  {w.kind === 'video' && ' · Video'}
                </span>
                <p className="mt-1 font-display text-xl">{title(w)}</p>
                <p className="text-sm text-cream/75">{caption(w)}</p>
              </div>
            </button>
          </Reveal>
        ))}
      </div>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title(current)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setOpen(null)}
        >
          <figure className="rise-in flex max-h-full flex-col items-center" onClick={(e) => e.stopPropagation()}>
            {current.kind === 'video' ? (
              <video
                key={current.video.src}
                src={current.video.src}
                poster={current.video.poster}
                autoPlay
                muted
                loop
                playsInline
                controls
                className="h-[78vh] w-auto max-w-[92vw] rounded-2xl"
              />
            ) : (
              <Image
                key={current.src}
                src={current.src}
                alt={current.title}
                width={current.w}
                height={current.h}
                sizes="90vw"
                className="h-[78vh] w-auto max-w-[92vw] rounded-2xl object-contain"
              />
            )}
            <figcaption className="mt-4 text-center text-cream">
              <p className="font-display text-xl">{title(current)}</p>
              <p className="text-sm text-cream/70">{caption(current)}</p>
            </figcaption>
          </figure>
          <button
            onClick={() => setOpen(null)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20"
            aria-label="Close"
          >
            ×
          </button>
          {items.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  step(-1)
                }}
                className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20"
                aria-label="Previous"
              >
                ‹
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  step(1)
                }}
                className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20"
                aria-label="Next"
              >
                ›
              </button>
            </>
          )}
        </div>
      )}
    </>
  )
}
