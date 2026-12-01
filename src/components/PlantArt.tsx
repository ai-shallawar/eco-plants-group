import type { PlantId } from '@/lib/constants'

/**
 * Stylised plant illustrations, used until real plant photos are provided.
 * Each sits in a terracotta pot so the set reads as one family.
 */
const G = { leaf: '#76b83b', mid: '#5a9a26', dark: '#2f5a1c', pot: '#c98a5e', potDark: '#a96d45' }

function Pot() {
  return (
    <g>
      <path d="M62 150h76l-8 44H70Z" fill={G.pot} />
      <rect x="56" y="142" width="88" height="12" rx="3" fill={G.potDark} />
    </g>
  )
}

const Areca = () => (
  <g className="sway">
    {[-38, -22, -8, 8, 22, 38].map((a, i) => (
      <g key={i} transform={`rotate(${a} 100 145)`}>
        <path d="M100 145 C100 100 98 60 100 20" stroke={G.dark} strokeWidth="2" fill="none" />
        {Array.from({ length: 9 }).map((_, j) => {
          const y = 35 + j * 12
          return (
            <g key={j}>
              <path d={`M100 ${y} q-18 4 -26 14`} stroke={i % 2 ? G.leaf : G.mid} strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d={`M100 ${y} q18 4 26 14`} stroke={i % 2 ? G.mid : G.leaf} strokeWidth="4" strokeLinecap="round" fill="none" />
            </g>
          )
        })}
      </g>
    ))}
  </g>
)

const Snake = () => (
  <g>
    {[
      [78, 60, -8],
      [92, 30, -3],
      [106, 45, 4],
      [120, 70, 10],
      [100, 80, 0],
    ].map(([x, top, r], i) => (
      <g key={i} transform={`rotate(${r} ${x} 145)`}>
        <path d={`M${x - 9} 145 C${x - 12} 100 ${x - 4} ${top + 20} ${x} ${top} C${x + 4} ${top + 20} ${x + 12} 100 ${x + 9} 145Z`} fill={i % 2 ? G.mid : G.dark} />
        <path d={`M${x - 6} 140 C${x - 8} 105 ${x - 3} ${top + 25} ${x} ${top + 8}`} stroke="#d7e9a8" strokeWidth="2" fill="none" />
        <path d={`M${x - 4} 120 h8 M${x - 5} 100 h9`} stroke={G.leaf} strokeWidth="3" opacity=".6" />
      </g>
    ))}
  </g>
)

const Spider = () => (
  <g className="sway">
    {Array.from({ length: 13 }).map((_, i) => {
      const a = -70 + i * 11.6
      return (
        <g key={i} transform={`rotate(${a} 100 145)`}>
          <path d="M100 145 Q96 100 100 62" stroke={G.leaf} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M100 145 Q96 100 100 62" stroke="#f3f7e6" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      )
    })}
  </g>
)

const PeaceLily = () => (
  <g>
    {[-40, -22, -5, 12, 30, 45].map((a, i) => (
      <g key={i} transform={`rotate(${a} 100 145)`}>
        <path d="M100 145 C88 110 86 75 100 52 C114 75 112 110 100 145Z" fill={i % 2 ? G.mid : G.dark} />
        <path d="M100 140 V60" stroke={G.leaf} strokeWidth="1.5" />
      </g>
    ))}
    {[
      [80, 40],
      [118, 34],
    ].map(([x, y], i) => (
      <g key={i}>
        <path d={`M${x} ${y + 50} Q${x + 2} ${y + 30} ${x} ${y + 18}`} stroke={G.mid} strokeWidth="2.5" fill="none" />
        <path d={`M${x} ${y} C${x - 12} ${y + 10} ${x - 8} ${y + 26} ${x} ${y + 22} C${x + 8} ${y + 26} ${x + 12} ${y + 10} ${x} ${y}Z`} fill="#ffffff" stroke="#e6e2d6" />
        <rect x={x - 1.5} y={y + 8} width="3" height="12" rx="1.5" fill="#f0d98a" />
      </g>
    ))}
  </g>
)

const Money = () => (
  <g>
    <rect x="97" y="30" width="6" height="118" rx="3" fill="#8a6a4a" />
    {Array.from({ length: 10 }).map((_, i) => {
      const y = 40 + i * 11
      const left = i % 2 === 0
      const x = left ? 86 : 114
      return (
        <path
          key={i}
          d={`M100 ${y} Q${x} ${y - 6} ${x + (left ? -10 : 10)} ${y + 6} Q${x} ${y + 16} 100 ${y + 4}Z`}
          fill={i % 3 === 0 ? '#a5cf5a' : i % 3 === 1 ? G.leaf : G.mid}
        />
      )
    })}
    {[
      [70, 150, 54, 188],
      [130, 150, 150, 192],
    ].map(([x1, y1, x2, y2], i) => (
      <g key={i}>
        <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 + 10} ${x2} ${y2}`} stroke={G.mid} strokeWidth="2" fill="none" />
        <ellipse cx={x2} cy={y2} rx="7" ry="5" fill={G.leaf} />
        <ellipse cx={(x1 + x2) / 2} cy={y1 + 14} rx="6" ry="4" fill={G.mid} />
      </g>
    ))}
  </g>
)

const ART: Record<PlantId, () => React.JSX.Element> = {
  areca: Areca,
  snake: Snake,
  spider: Spider,
  'peace-lily': PeaceLily,
  'money-plant': Money,
}

export function PlantArt({ id, className = '' }: { id: PlantId; className?: string }) {
  const Art = ART[id]
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`${id} illustration`}>
      <Art />
      <Pot />
    </svg>
  )
}
