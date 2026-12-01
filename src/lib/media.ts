import type { PlantId } from './constants'

/**
 * All photos and videos used on the site, in one place.
 * Files live in /public/images (optimised WebP + muted H.264 MP4).
 */

export const PLANT_PHOTOS: Record<PlantId, { src: string; bulk: string; alt: string; bulkAlt: string }> = {
  areca: {
    src: '/images/plants/areca.webp',
    bulk: '/images/plants/areca-farm.webp',
    alt: 'Three tall Areca Palms in grey planters on a balcony',
    bulkAlt: 'Dense Areca Palm clumps growing in the field',
  },
  snake: {
    src: '/images/plants/snake.webp',
    bulk: '/images/plants/snake-bulk.webp',
    alt: 'Snake Plant in a white pot beside a sunny window',
    bulkAlt: 'A row of Snake Plants planted along a garden path',
  },
  spider: {
    src: '/images/plants/spider.webp',
    bulk: '/images/plants/spider-bulk.webp',
    alt: 'Spider Plant in a cream pot on a wooden table',
    bulkAlt: 'Hundreds of Spider Plants growing in bulk',
  },
  'peace-lily': {
    src: '/images/plants/peace-lily.webp',
    bulk: '/images/plants/peace-lily-bulk.webp',
    alt: 'Peace Lily on a wooden stand in a bright living room',
    bulkAlt: 'A bed of flowering Peace Lilies',
  },
  'money-plant': {
    src: '/images/plants/money-plant.webp',
    bulk: '/images/plants/money-plant-bulk.webp',
    alt: 'Trailing Money Plant on a wall shelf',
    bulkAlt: 'Money Plant grown on a moss stick',
  },
  fern: {
    src: '/images/plants/fern.webp',
    bulk: '/images/plants/fern-bulk.webp',
    alt: 'Two ferns in hanging baskets indoors',
    bulkAlt: 'Fern in a hanging basket on a porch',
  },
  'ribbon-grass': {
    src: '/images/plants/ribbon-grass.webp',
    bulk: '/images/plants/ribbon-grass-bulk.webp',
    alt: 'Ribbon Grass with white-striped leaves',
    bulkAlt: 'A bed of Ribbon Grass planted in bulk',
  },
}

export const FARM_PHOTO = {
  src: '/images/farm-areca-nursery.webp',
  alt: 'Areca Palm saplings in grow bags at the farm, under tall areca nut trees',
}

export type Video = { src: string; poster: string; title: string; caption: string }

export const VIDEOS = {
  driveway: {
    src: '/images/video/villa-driveway.mp4',
    poster: '/images/video/villa-driveway.webp',
    title: 'Villa driveway & lawn',
    caption: 'Stone paving with grass joints, curved lawn beds',
  },
  pergola: {
    src: '/images/video/villa-pergola.mp4',
    poster: '/images/video/villa-pergola.webp',
    title: 'Villa pergola & potted garden',
    caption: 'Creeper pergola, hanging baskets, layered pots',
  },
  arecaBed: {
    src: '/images/video/areca-bed.mp4',
    poster: '/images/video/areca-bed.webp',
    title: 'Areca Palm feature bed',
    caption: 'Edging, mulch, pebbles, layered plants and garden lights',
  },
  balcony: {
    src: '/images/video/balcony.mp4',
    poster: '/images/video/balcony.webp',
    title: 'High-rise balcony garden',
    caption: 'Railing planters, seasonal flowers, artificial turf',
  },
} satisfies Record<string, Video>

export type WorkItem =
  | { kind: 'video'; category: WorkCategory; video: Video }
  | { kind: 'photo'; category: WorkCategory; src: string; title: string; caption: string; w: number; h: number }

export type WorkCategory = 'villa' | 'vertical' | 'terrace'

export const WORK_CATEGORY_LABELS: Record<WorkCategory, string> = {
  villa: 'Villas & homes',
  vertical: 'Vertical gardens',
  terrace: 'Balcony & terrace',
}

export const WORK: WorkItem[] = [
  { kind: 'video', category: 'villa', video: VIDEOS.driveway },
  {
    kind: 'photo',
    category: 'vertical',
    src: '/images/work/vertical-garden.webp',
    title: 'Terrace living wall',
    caption: 'Pocket planters with a turf and pebble base',
    w: 736,
    h: 981,
  },
  { kind: 'video', category: 'terrace', video: VIDEOS.balcony },
  {
    kind: 'photo',
    category: 'terrace',
    src: '/images/work/balcony-corridor.webp',
    title: 'Balcony garden corridor',
    caption: 'Turf runner lined with flowering pots',
    w: 563,
    h: 1000,
  },
  { kind: 'video', category: 'villa', video: VIDEOS.pergola },
  { kind: 'video', category: 'villa', video: VIDEOS.arecaBed },
  {
    kind: 'photo',
    category: 'vertical',
    src: '/images/work/vertical-garden-2.webp',
    title: 'Modular green wall',
    caption: 'Wall-mounted pot grid with trailing plants',
    w: 750,
    h: 1000,
  },
  {
    kind: 'photo',
    category: 'terrace',
    src: '/images/work/balcony-garden.webp',
    title: 'Railing planters',
    caption: 'Two-tier planters and hanging pots',
    w: 563,
    h: 1000,
  },
]
