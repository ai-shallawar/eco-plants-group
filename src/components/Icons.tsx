type P = { className?: string }

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
}

export const PhoneIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg {...base} className={className}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </svg>
)

export const WhatsAppIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
  </svg>
)

export const ArrowIcon = ({ className = 'h-4 w-4' }: P) => (
  <svg {...base} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const LeafIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className}>
    <path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15Z" />
    <path d="M5 19 13 11" />
  </svg>
)

export const HomeIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className}>
    <path d="M3 11 12 4l9 7" />
    <path d="M5 10v10h14V10" />
    <path d="M10 20v-5h4v5" />
  </svg>
)

export const BuildingIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className}>
    <rect x="4" y="3" width="16" height="18" rx="1" />
    <path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1" />
  </svg>
)

export const HotelIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className}>
    <path d="M3 20V8l9-4 9 4v12" />
    <path d="M3 20h18M8 20v-5h8v5M8 11h.01M12 11h.01M16 11h.01" />
  </svg>
)

export const WallIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M8 7c1 1 2 1 3 0M13 11c1 1 2 1 3 0M8 15c1 1 2 1 3 0" />
  </svg>
)

export const SunIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
  </svg>
)

export const PotIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className}>
    <path d="M6 13h12l-1.5 8h-9Z" />
    <path d="M12 13V8M12 8c0-3 2-5 5-5 0 3-2 5-5 5ZM12 10c0-2-1.5-4-4-4 0 2 1.5 4 4 4Z" />
  </svg>
)

export const AirIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg {...base} className={className}>
    <path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7" />
  </svg>
)

export const TruckIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className}>
    <path d="M2 6h11v10H2zM13 10h4l3 3v3h-7" />
    <circle cx="6" cy="18" r="2" />
    <circle cx="17" cy="18" r="2" />
  </svg>
)

export const CheckIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg {...base} className={className}>
    <path d="m5 12 5 5 9-10" />
  </svg>
)

export const SERVICE_ICONS = {
  villa: HomeIcon,
  office: BuildingIcon,
  hotel: HotelIcon,
  vertical: WallIcon,
  terrace: SunIcon,
  indoor: PotIcon,
} as const
