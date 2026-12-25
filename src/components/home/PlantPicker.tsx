'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { PLANTS, waLink } from '@/lib/constants'
import { PLANT_PHOTOS } from '@/lib/media'
import { WhatsAppIcon } from '../Icons'

/** The plants we grow: pick a name, see the plant and how it looks in bulk. */
export function PlantPicker() {
  const [i, setI] = useState(0)
  const plant = PLANTS[i]
  const photo = PLANT_PHOTOS[plant.id]

  return (
    <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:block lg:overflow-visible lg:px-0">
        {PLANTS.map((p, n) => (
          <li key={p.id} className="shrink-0">
            <button type="button" aria-pressed={n === i} onClick={() => setI(n)} className="plant-name">
              {p.name}
            </button>
          </li>
        ))}
      </ul>

      <div className="grid gap-5 sm:grid-cols-[1.35fr_1fr] sm:gap-7">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-forest/10">
          {PLANTS.map((p, n) => (
            <Image
              key={p.id}
              src={PLANT_PHOTOS[p.id].src}
              alt={n === i ? PLANT_PHOTOS[p.id].alt : ''}
              aria-hidden={n !== i}
              fill
              sizes="(min-width: 1024px) 32vw, (min-width: 640px) 55vw, 100vw"
              className={`object-cover transition-[opacity,scale] duration-700 ${n === i ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
            />
          ))}
        </div>
        <div className="flex flex-col" aria-live="polite">
          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl bg-forest/10 sm:block">
            <Image key={plant.id} src={photo.bulk} alt={photo.bulkAlt} fill sizes="22vw" className="object-cover" />
          </div>
          <p className="text-xl leading-snug text-forest sm:mt-5">{plant.benefit}</p>
          <ul className="mt-4 text-forest/80">
            {plant.sizes.map((s) => (
              <li key={s} className="border-t border-forest/15 pb-1 pt-2">
                {s.replace(' · ', ', ')}
              </li>
            ))}
            <li className="border-t border-forest/15 pb-1 pt-2">{plant.light}</li>
          </ul>
          <div className="mt-6 flex flex-col gap-2.5 sm:mt-auto sm:pt-6">
            <a
              href={waLink(`Hi Eco Plants Hub, please share bulk prices for ${plant.name}. Quantity: __ , Size: __`)}
              target="_blank"
              rel="noopener"
              className="btn btn-solid"
            >
              <WhatsAppIcon className="h-5 w-5" /> Ask bulk price
            </a>
            <Link href={`/book?service=plants&plant=${plant.id}`} className="btn btn-line">
              Book a call
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
