// Blog articles. Each targets one search people in Bengaluru actually make.
// To add a post: copy one object, change the slug/title/content. It appears
// automatically on /blog, in the sitemap and with Article structured data.

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'cta'; kind: 'landscaping' | 'plants'; text: string }

export type Post = {
  slug: string
  title: string
  description: string
  keywords: string[]
  date: string
  updated?: string
  readMins: number
  category: 'Plants' | 'Landscaping'
  body: Block[]
}

export const POSTS: Post[] = [
  {
    slug: 'best-air-purifying-plants-for-office-bangalore',
    title: '5 Best Air-Purifying Plants for Offices in Bangalore (2026 Guide)',
    description:
      'Areca Palm, Snake Plant, Spider Plant, Peace Lily and Money Plant — which indoor plants suit Bangalore offices, how many you need, and how to buy them in bulk.',
    keywords: ['air purifying plants for office', 'office plants Bangalore', 'indoor plants bulk Bangalore'],
    date: '2026-12-01',
    readMins: 6,
    category: 'Plants',
    body: [
      {
        type: 'p',
        text: 'Plants make an office feel calmer, look more premium and help people feel better at their desks. But not every plant survives air-conditioning, low light and weekend neglect. After growing and supplying plants in Bengaluru since 2007, these are the five we recommend most for workplaces.',
      },
      { type: 'h2', text: '1. Areca Palm — best for lobbies and large rooms' },
      {
        type: 'p',
        text: 'The Areca Palm (Dypsis lutescens) is the plant we are known for. Its feathery fronds fill corners and reception areas beautifully, and it releases moisture into the air, which helps in dry air-conditioned spaces. It likes bright, indirect light — near a window, not in direct afternoon sun.',
      },
      { type: 'h2', text: '2. Snake Plant — for desks and low light' },
      {
        type: 'p',
        text: 'Snake Plant (Sansevieria) tolerates low light, needs water only every 2–3 weeks and keeps its upright shape for years. It is the safest choice for desks, cabins and meeting rooms where nobody is in charge of plants.',
      },
      { type: 'h2', text: '3. Spider Plant — for shelves and hanging pots' },
      {
        type: 'p',
        text: 'Spider Plant (Chlorophytum comosum) grows fast, is non-toxic to pets and looks great trailing from shelves or hanging baskets in cafeterias and breakout areas.',
      },
      { type: 'h2', text: '4. Peace Lily — for a touch of flowers' },
      {
        type: 'p',
        text: 'Peace Lily (Spathiphyllum) is one of the few flowering plants that does well in office light. Its leaves droop slightly when thirsty, which makes watering easy to judge. Keep it away from pets — it is mildly toxic if chewed.',
      },
      { type: 'h2', text: '5. Money Plant — hardy and popular' },
      {
        type: 'p',
        text: 'Money Plant (Pothos, Epipremnum aureum) is the most forgiving plant on this list. Grow it on a moss stick as a column, or let it trail from planters. Many Indian businesses also like it for good luck.',
      },
      { type: 'h2', text: 'Do plants really clean office air?' },
      {
        type: 'p',
        text: 'The famous NASA Clean Air Study (1989) showed these plants removing chemicals in small sealed chambers. In a real office with ventilation, the effect of a few pots is small — you would need a lot of plants to match an air purifier. The honest benefit is a healthier-feeling workspace: more humidity, less stress and a better looking office. That is why we recommend plenty of plants, grouped well, rather than one pot in a corner.',
      },
      { type: 'h2', text: 'How many plants does an office need?' },
      {
        type: 'table',
        head: ['Space', 'Suggested plants'],
        rows: [
          ['Reception / lobby', '2–4 Areca Palms (medium up to 4.5 ft, or large 7–10 ft)'],
          ['Open workspace', '1 medium plant per 4–6 desks'],
          ['Cabins & meeting rooms', '1–2 Snake Plants or Peace Lilies'],
          ['Cafeteria / breakout', 'Spider Plants or Money Plants in hanging pots'],
        ],
      },
      {
        type: 'cta',
        kind: 'plants',
        text: 'Furnishing an office? We supply all five plants in bulk, straight from our farm, with delivery across Bengaluru.',
      },
    ],
  },
  {
    slug: 'areca-palm-care-guide',
    title: 'Areca Palm Care Guide: Light, Water & Common Problems',
    description:
      'How to keep an Areca Palm healthy indoors in India — light, watering, yellow leaves, brown tips and repotting, from growers with 15+ years of experience.',
    keywords: ['areca palm care', 'areca palm yellow leaves', 'areca palm indoor'],
    date: '2026-12-01',
    readMins: 5,
    category: 'Plants',
    body: [
      {
        type: 'p',
        text: 'We have grown Areca Palms on our farm near Bengaluru since 2007. This is the care advice we give every customer who takes one home.',
      },
      { type: 'h2', text: 'Light' },
      {
        type: 'p',
        text: 'Bright, indirect light is ideal — a few feet from an east or north window. Direct afternoon sun burns the fronds yellow, while a dark corner makes the palm thin and droopy over a few months.',
      },
      { type: 'h2', text: 'Water' },
      {
        type: 'ul',
        items: [
          'Water when the top 2–3 cm of soil is dry — usually once or twice a week indoors.',
          'Water less in the monsoon and cooler months.',
          'Never let the pot stand in water. Soggy roots are the most common way Areca Palms die.',
        ],
      },
      { type: 'h2', text: 'Why are my Areca Palm leaves turning yellow?' },
      {
        type: 'ul',
        items: [
          'Too much direct sun — move it back from the window.',
          'Overwatering — check the pot drains and let the soil dry slightly.',
          'Old lower fronds — natural; trim them at the base.',
        ],
      },
      { type: 'h2', text: 'Brown leaf tips' },
      {
        type: 'p',
        text: 'Brown tips usually mean dry air or a build-up of salts from tap water. Mist occasionally in air-conditioned rooms, and flush the pot with plenty of water once a month so excess salts drain out.',
      },
      { type: 'h2', text: 'Feeding and repotting' },
      {
        type: 'p',
        text: 'Feed with a balanced liquid fertiliser once a month from March to October. Repot every 2–3 years, in spring, only one pot size larger — Areca Palms like being slightly root-bound.',
      },
      {
        type: 'cta',
        kind: 'plants',
        text: 'Need healthy Areca Palms, from small (up to 1.5 ft) to large (7–10 ft)? Get farm-direct bulk prices from Eco Plants Hub.',
      },
    ],
  },
  {
    slug: 'vertical-garden-cost-bangalore',
    title: 'Vertical Garden Cost in Bangalore: Price per Sq Ft (2026)',
    description:
      'What a living green wall costs in Bangalore, what drives the price per sq ft, and how to choose between indoor and outdoor vertical gardens.',
    keywords: ['vertical garden cost Bangalore', 'green wall price per sq ft', 'vertical garden installation Bangalore'],
    date: '2026-12-01',
    readMins: 5,
    category: 'Landscaping',
    body: [
      {
        type: 'p',
        text: 'Vertical gardens — living walls — turn a plain wall into the most striking feature of a home, office or restaurant while using no floor space. Here is what goes into the cost.',
      },
      { type: 'h2', text: 'Typical price range' },
      {
        type: 'p',
        text: 'Our vertical gardens in Bengaluru start from about ₹450 per sq ft and can go to ₹900+ per sq ft depending on the factors below. A 50 sq ft balcony wall therefore usually starts around ₹22,500, and a 200 sq ft reception wall around ₹90,000.',
      },
      { type: 'h2', text: 'What affects the price' },
      {
        type: 'table',
        head: ['Factor', 'Why it matters'],
        rows: [
          ['System type', 'Modular pots, felt pockets or panel systems differ in material cost and lifespan.'],
          ['Irrigation', 'Automatic drip with a timer costs more upfront but saves plants and labour.'],
          ['Indoor vs outdoor', 'Indoor walls may need grow lights; outdoor walls need sun-hardy plants.'],
          ['Plant choice & density', 'More plants per sq ft gives an instant full look.'],
          ['Wall height & access', 'High walls need scaffolding and extra safety work.'],
        ],
      },
      { type: 'h2', text: 'Maintenance' },
      {
        type: 'p',
        text: 'A living wall needs regular care — trimming, replacing the odd plant and checking the irrigation. We offer monthly maintenance plans so the wall stays full year-round.',
      },
      {
        type: 'cta',
        kind: 'landscaping',
        text: 'Planning a green wall? Book a site visit (free within 5 km) and get an exact per-sq-ft quote.',
      },
    ],
  },
  {
    slug: 'landscaping-cost-per-sq-ft-bangalore',
    title: 'Landscaping Cost per Sq Ft in Bangalore: Villas, Terraces & Offices',
    description:
      'A clear guide to garden and landscaping prices in Bangalore for villas, terraces, balconies, offices and hotels — and how to get an accurate quote.',
    keywords: ['landscaping cost per sq ft Bangalore', 'terrace garden cost Bangalore', 'villa garden design Bangalore'],
    date: '2026-12-01',
    readMins: 5,
    category: 'Landscaping',
    body: [
      {
        type: 'p',
        text: 'Most landscaping in Bengaluru is quoted per square foot. The rate depends on what goes into the space — lawn, plants, pathways, lighting and irrigation. These are our current starting rates.',
      },
      {
        type: 'table',
        head: ['Type of space', 'Starting rate (₹ / sq ft)'],
        rows: [
          ['Terrace & balcony gardens', '150 – 450'],
          ['Villa & home gardens', '180 – 500'],
          ['Office & corporate', '200 – 550'],
          ['Hotels & resorts', '250 – 700'],
          ['Vertical gardens', '450 – 900'],
        ],
      },
      { type: 'h2', text: 'What is included' },
      {
        type: 'ul',
        items: [
          'Site visit, measurement and design',
          'Soil preparation and plants (grown on our own farm)',
          'Lawn, pathways and planters as per design',
          'Drip or sprinkler irrigation where needed',
        ],
      },
      { type: 'h2', text: 'How to keep the cost down' },
      {
        type: 'ul',
        items: [
          'Use larger groups of a few plant types instead of many different plants.',
          'Choose hardy, local-climate plants that need less replacement.',
          'Install irrigation early — it prevents expensive plant losses later.',
        ],
      },
      {
        type: 'cta',
        kind: 'landscaping',
        text: 'Use our estimator for a quick range, then book a site visit (free within 5 km) for an exact quote.',
      },
    ],
  },
  {
    slug: 'buying-indoor-plants-in-bulk-guide',
    title: 'Buying Indoor Plants in Bulk: A Guide for Offices, Builders & Decorators',
    description:
      'How to order indoor plants in bulk in Bangalore — choosing plants and sizes, checking quality, delivery and getting the best price per plant.',
    keywords: ['indoor plants wholesale Bangalore', 'bulk plants supplier', 'areca palm wholesale'],
    date: '2026-12-01',
    readMins: 4,
    category: 'Plants',
    body: [
      {
        type: 'p',
        text: 'Whether you are fitting out an office, handing over apartments or decorating an event, buying plants in bulk directly from a grower saves money and gives you consistent, healthy stock.',
      },
      { type: 'h2', text: '1. Pick fewer varieties' },
      {
        type: 'p',
        text: 'A few varieties in larger numbers look more designed and are easier to maintain. Areca Palm, Snake Plant, Spider Plant, Peace Lily and Money Plant cover almost every indoor need.',
      },
      { type: 'h2', text: '2. Decide sizes before asking for prices' },
      {
        type: 'p',
        text: 'Price depends mostly on size. Tell your supplier the height (for example 3 ft Areca Palm) and pot type you need, so quotes are comparable.',
      },
      { type: 'h2', text: '3. Check quality' },
      {
        type: 'ul',
        items: [
          'Healthy green colour, no pests under leaves',
          'Firm roots that fill the pot without circling',
          'Plants hardened for indoor light, not straight from full sun',
        ],
      },
      { type: 'h2', text: '4. Plan delivery and placement' },
      {
        type: 'p',
        text: 'Share the delivery address, floor and access early. Large orders are best delivered in the morning and placed the same day.',
      },
      {
        type: 'cta',
        kind: 'plants',
        text: 'Send us the plant, size and quantity on WhatsApp for a farm-direct bulk price.',
      },
    ],
  },
]

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug)
