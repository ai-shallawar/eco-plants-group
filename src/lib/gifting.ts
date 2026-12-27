// Gift plants — a short list on purpose. Edit plants, packs and the smallest order here;
// the Gifting page and the chat both read from this file.

export const GIFT_MIN = 50

export const GIFT_PLANTS = [
  // The first plant gets the wide card on the page
  {
    id: 'areca',
    name: 'Small Areca Palm',
    botanical: 'Dypsis lutescens',
    line: 'Green, full and good to look at. Hand it over on stage in place of a bouquet, and it goes home to grow for years. The gift size is up to 1.5 ft. We also grow bigger ones, up to 4.5 ft.',
    light: 'Bright light, no harsh sun',
    water: '2–3 times a week',
    bestFor: 'Stage guests, functions and flat handovers',
    source: 'Grown on our farm',
    photo: '/images/gifting/small-areca.webp',
    alt: 'Small Areca Palm in a white pot',
  },
  {
    id: 'snake',
    name: 'Snake Plant',
    botanical: 'Sansevieria',
    line: 'The safest choice. Looks smart anywhere and forgives a missed week.',
    light: 'Low to bright light',
    water: 'Every 2–3 weeks',
    bestFor: 'Teams and joining kits',
    source: 'Grown on our farm',
    photo: '/images/gifting/snake.webp',
    alt: 'Two small Snake Plants in dark green pots, held in one hand',
  },
  {
    id: 'peace-lily',
    name: 'Peace Lily',
    botanical: 'Spathiphyllum',
    line: 'White blooms and deep green leaves. Feels like flowers, but keeps growing.',
    light: 'Low to medium light',
    water: 'Once or twice a week',
    bestFor: 'Welcomes, thank-yous and Women’s Day',
    source: 'Grown on our farm',
    photo: '/images/gifting/peace-lily.webp',
    alt: 'Peace Lily with a white bloom in a white pot',
  },
  {
    id: 'jade',
    name: 'Jade Plant',
    botanical: 'Crassula ovata',
    line: 'Known in many homes as a lucky plant. Small, neat and long-lived.',
    light: 'Bright light, near a window',
    water: 'Every 1–2 weeks',
    bestFor: 'Wedding return gifts and Diwali',
    source: 'Hand-picked for your order',
    photo: '/images/gifting/jade.webp',
    alt: 'Jade Plant in a ribbed white pot, held up in one hand',
  },
  {
    id: 'syngonium',
    name: 'Syngonium',
    botanical: 'Syngonium podophyllum',
    line: 'Arrow-shaped leaves with pale, silvery veins. Fresh, full and a little different.',
    light: 'Medium to bright light, no harsh sun',
    water: 'About once a week',
    bestFor: 'Functions and client gifts',
    source: 'Hand-picked for your order',
    photo: '/images/gifting/syngonium.webp',
    alt: 'Syngonium with pale-veined, arrow-shaped leaves in a dark pot, held in one hand',
  },
] as const

export const GIFT_PACKS = [
  {
    id: 'classic',
    name: 'Classic',
    text: 'For big guest lists and large teams.',
    includes: ['Plant in a neat pot', 'Care card', 'Packed so it travels safely'],
  },
  {
    id: 'premium',
    name: 'Premium',
    text: 'For special guests, families and clients.',
    includes: ['Plant in a ceramic pot', 'Your logo on the pot or tag', 'A name on every card', 'Gift box or ribbon', 'Care card'],
  },
] as const

export const GIFT_OCCASIONS = [
  'Wedding or reception',
  'Function or inauguration',
  'Welcoming a special guest',
  'Joining kits',
  'Work anniversaries',
  'Women’s Day',
  'Diwali or festival',
  'Flat handover',
  'Client gifts',
  'Something else',
] as const

export const GIFT_FAQS = [
  {
    q: 'What is the smallest order?',
    a: `${GIFT_MIN} plants. You can mix the plants in one order, and the price per plant drops as the quantity goes up.`,
  },
  {
    q: 'Can you add our logo?',
    a: 'Yes, with the Premium pack. Send us your logo and we show you how it will look before we make it. Orders with a logo need more time, so tell us your date early.',
  },
  {
    q: 'Do these plants clean the air?',
    a: 'Every plant adds a little freshness, but one pot will not work like an air purifier. We suggest these because they look good, last long and are easy to keep.',
  },
  {
    q: 'Are they safe around pets?',
    a: 'Areca Palm is safe for cats and dogs. The others can upset the stomach of a pet or small child if chewed, so keep them out of reach. We print this on the care card.',
  },
  {
    q: 'Can we get a different plant?',
    a: 'Yes. We also grow Money Plants and Spider Plants on our farm, and can pack them as gifts. For anything else, ask us and we will check.',
  },
] as const
