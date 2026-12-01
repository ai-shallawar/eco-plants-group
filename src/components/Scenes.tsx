/**
 * Illustrated backdrops for the two hero halves.
 * Swap for real photos/video (public/images/...) when available.
 */

export function GardenScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f3a2b" />
          <stop offset="1" stopColor="#2f5a3a" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#gsky)" />
      <circle cx="640" cy="120" r="70" fill="#f0d98a" opacity=".25" />
      {/* villa */}
      <g opacity=".9">
        <rect x="430" y="250" width="300" height="180" fill="#e9e3d3" />
        <path d="M410 255 L580 180 L750 255Z" fill="#c98a5e" />
        <rect x="470" y="300" width="60" height="50" fill="#9fb8a6" />
        <rect x="560" y="300" width="60" height="50" fill="#9fb8a6" />
        <rect x="650" y="330" width="45" height="100" fill="#7a6e66" />
      </g>
      {/* lawn */}
      <path d="M0 430 Q400 390 800 430 V600 H0Z" fill="#5a9a26" />
      <path d="M0 470 Q400 440 800 480 V600 H0Z" fill="#76b83b" />
      {/* path */}
      <path d="M560 430 Q520 520 430 600 H560 Q600 520 640 430Z" fill="#ece7da" opacity=".9" />
      {/* palms */}
      {[90, 230, 360, 760].map((x, i) => (
        <g key={x} className="sway" style={{ animationDelay: `${i * -1.3}s` }}>
          <path d={`M${x} 470 Q${x - 6} 380 ${x + 4} 300`} stroke="#4a3a2a" strokeWidth="6" fill="none" />
          {[-60, -30, 0, 30, 60, 90, -90].map((a) => (
            <path
              key={a}
              d={`M${x + 4} 300 q${40 * Math.sin((a * Math.PI) / 180)} -30 ${80 * Math.sin((a * Math.PI) / 180)} ${30 - 30 * Math.cos((a * Math.PI) / 180)}`}
              stroke="#76b83b"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
          ))}
        </g>
      ))}
      {/* hedges */}
      {[0, 120, 240, 680].map((x) => (
        <ellipse key={x} cx={x + 50} cy="470" rx="70" ry="28" fill="#2f5a1c" />
      ))}
    </svg>
  )
}

export function FarmScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8f3dc" />
          <stop offset="1" stopColor="#f7f5ee" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#fsky)" />
      {/* rows of potted palms receding */}
      {[0, 1, 2, 3].map((row) => {
        const y = 300 + row * 85
        const s = 0.55 + row * 0.22
        return (
          <g key={row}>
            {Array.from({ length: 9 - row }).map((_, i) => {
              const x = (i + 0.5) * (800 / (9 - row))
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                  <g className="sway" style={{ animationDelay: `${(i + row) * -0.7}s` }}>
                    {[-50, -25, 0, 25, 50].map((a) => (
                      <path
                        key={a}
                        d={`M0 0 Q${a * 0.4} -50 ${a} -90`}
                        stroke={row % 2 ? '#5a9a26' : '#76b83b'}
                        strokeWidth="7"
                        strokeLinecap="round"
                        fill="none"
                      />
                    ))}
                  </g>
                  <path d="M-22 0h44l-5 26h-34Z" fill="#c98a5e" />
                </g>
              )
            })}
          </g>
        )
      })}
      {/* clean air particles */}
      {Array.from({ length: 14 }).map((_, i) => (
        <circle
          key={i}
          cx={40 + i * 55}
          cy={330 + (i % 4) * 40}
          r={3 + (i % 3)}
          fill="#76b83b"
          className="air-dot"
          style={{ animationDelay: `${i * 0.37}s` }}
        />
      ))}
    </svg>
  )
}
