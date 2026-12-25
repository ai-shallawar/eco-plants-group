import Link from 'next/link'
import { VIDEOS } from '@/lib/media'
import { AutoVideo } from '../AutoVideo'

/** Straight after the 3D garden: clips of gardens we have really finished. The last is the bed the 3D one is modelled on. */
export function RealGardens() {
  const reels = [VIDEOS.driveway, VIDEOS.pergola, VIDEOS.balcony, VIDEOS.arecaBed]
  return (
    <section className="real-gardens">
      <div className="mx-auto max-w-[88rem] px-4 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="display max-w-[12ch] text-[clamp(2.6rem,6vw,6rem)]">These ones are real.</h2>
          <div className="max-w-sm md:pb-2">
            <p className="text-lg leading-snug text-[#f3f6e9]/80">Four finished gardens, from a villa driveway to a high-rise balcony.</p>
            <Link href="/projects" className="btn btn-light mt-5">
              See all projects
            </Link>
          </div>
        </div>
        <div className="reels">
          {reels.map((v) => (
            <figure key={v.src}>
              <div className="overflow-hidden rounded-2xl">
                <AutoVideo src={v.src} poster={v.poster} label={v.title} className="aspect-[9/15] w-full object-cover" />
              </div>
              <figcaption className="mt-3">
                <span className="block text-xl font-semibold">{v.title}</span>
                <span className="block leading-snug text-[#f3f6e9]/70">{v.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
