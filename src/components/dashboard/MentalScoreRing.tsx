interface Props {
  score: number;
  size?: number;
}

/**
 * The Dawn Dial — the app's signature element.
 * A wellness score rendered as the warmth of approaching dawn: the dial's inner
 * light grows and a sun rises along the arc as the score climbs from the long
 * night toward first light.
 */
export function MentalScoreRing({ score, size = 168 }: Props) {
  const s = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (s / 100) * circumference;

  // Sun rides the leading tip of the arc. The SVG is rotated -90deg in CSS so
  // the arc begins at the top; the sun uses the same unrotated frame to match.
  const angle = (s / 100) * 360 * (Math.PI / 180);
  const sunX = 60 + radius * Math.cos(angle);
  const sunY = 60 + radius * Math.sin(angle);

  // Warmth of the inner glow grows with wellness.
  const glow = 0.08 + (s / 100) * 0.34;

  const label =
    s >= 75 ? 'First light' :
    s >= 50 ? 'Holding steady' :
    s >= 25 ? 'Heavy weather' :
    'The long night';

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative"
        style={{ width: size, height: size }}
        role="img"
        aria-label={`Wellness score ${Math.round(s)} out of 100 — ${label}`}
      >
        <svg width={size} height={size} viewBox="0 0 120 120" className="-rotate-90" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="dawn-arc" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f6a345" />
              <stop offset="55%" stopColor="#ef7359" />
              <stop offset="100%" stopColor="#e87b9a" />
            </linearGradient>
            <radialGradient id="dawn-inner" cx="50%" cy="62%" r="55%">
              <stop offset="0%" stopColor="#f6a345" stopOpacity={glow} />
              <stop offset="55%" stopColor="#ef7359" stopOpacity={glow * 0.5} />
              <stop offset="100%" stopColor="#15131e" stopOpacity="0" />
            </radialGradient>
            <filter id="sun-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Inner dawn glow */}
          <circle cx="60" cy="60" r={radius - 6} fill="url(#dawn-inner)" />

          {/* Night track */}
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="7" />

          {/* Dawn progress arc */}
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke="url(#dawn-arc)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1)' }}
          />

          {/* The rising sun at the arc tip */}
          <circle cx={sunX} cy={sunY} r="6.5" fill="#fff7ec" filter="url(#sun-glow)"
            style={{ transition: 'cx 1.4s cubic-bezier(0.22,1,0.36,1), cy 1.4s cubic-bezier(0.22,1,0.36,1)' }} />
        </svg>

        {/* Center readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center sun-rise" aria-hidden="true">
          <span className="font-display dawn-text font-semibold tabular-nums leading-none" style={{ fontSize: size * 0.30 }}>
            {Math.round(s)}
          </span>
          <span className="eyebrow mt-1.5" style={{ fontSize: Math.max(8, size * 0.055) }}>{label}</span>
        </div>
      </div>
    </div>
  );
}
