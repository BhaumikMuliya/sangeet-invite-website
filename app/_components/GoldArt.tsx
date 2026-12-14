/**
 * Gold-foil line art and glitter disco balls, all inline SVG.
 * <ArtDefs /> must be rendered once per page: it holds the shared
 * gold gradient (#gold) and glitter filter (#glitter) every piece references.
 */

type P = { className?: string; style?: React.CSSProperties };

const line = {
  fill: "none",
  stroke: "url(#gold)",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function ArtDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e2a6" />
          <stop offset=".28" stopColor="#d2a24c" />
          <stop offset=".5" stopColor="#fbe7b0" />
          <stop offset=".72" stopColor="#b8862f" />
          <stop offset="1" stopColor="#e9c875" />
        </linearGradient>
        <radialGradient id="ball-shade" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".35" />
          <stop offset=".55" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#0d0c22" stopOpacity=".75" />
        </radialGradient>
        <filter id="glitter" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="7" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" result="g" />
          <feComponentTransfer in="g" result="c">
            <feFuncR type="discrete" tableValues="0.18 0.4 0.62 0.8 0.92 1" />
            <feFuncG type="discrete" tableValues="0.18 0.4 0.62 0.8 0.92 1" />
            <feFuncB type="discrete" tableValues="0.26 0.46 0.68 0.84 0.94 1" />
            <feFuncA type="linear" slope="0" intercept="1" />
          </feComponentTransfer>
          <feComposite in="c" in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

/** Silver glitter disco ball, hung on a string of length `string` (viewBox units). */
export function GlitterBall({ className, style, string = 60 }: P & { string?: number }) {
  const cy = string + 50;
  return (
    <svg viewBox={`0 0 100 ${string + 100}`} className={className} style={style} aria-hidden>
      <line x1="50" y1="0" x2="50" y2={string + 2} stroke="#c9c9d6" strokeWidth="1.4" />
      <circle cx="50" cy={cy} r="48" fill="#fff" filter="url(#glitter)" />
      <circle cx="50" cy={cy} r="48" fill="url(#ball-shade)" />
      <g fill="none" stroke="#1b1a33" strokeWidth="1.1" opacity=".55">
        {[-32, -16, 0, 16, 32].map((dy) => {
          const half = Math.sqrt(48 * 48 - dy * dy);
          return <line key={dy} x1={50 - half} y1={cy + dy} x2={50 + half} y2={cy + dy} />;
        })}
        {[14, 32].map((rx) => (
          <ellipse key={rx} cx="50" cy={cy} rx={rx} ry="48" />
        ))}
        <circle cx="50" cy={cy} r="48" />
      </g>
    </svg>
  );
}

export function Vinyl({ className, style }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} aria-hidden>
      <circle cx="100" cy="100" r="92" {...line} strokeWidth={4} />
      <path d="M38 138 A72 72 0 0 1 60 46" {...line} />
      <path d="M150 52 A70 70 0 0 1 160 128" {...line} />
      <path d="M60 150 A60 60 0 0 0 132 154" {...line} />
      <circle cx="100" cy="100" r="30" {...line} />
      <path d="M84 132 A36 36 0 0 0 118 132" {...line} />
      <circle cx="100" cy="100" r="5" {...line} />
    </svg>
  );
}

export function Cassette({ className, style }: P) {
  return (
    <svg viewBox="0 0 220 140" className={className} style={style} aria-hidden>
      <rect x="6" y="6" width="208" height="128" rx="12" {...line} strokeWidth={4} />
      <path d="M22 24 H198" {...line} />
      <path d="M22 34 H150" {...line} />
      <rect x="46" y="50" width="128" height="40" rx="20" {...line} />
      <circle cx="70" cy="70" r="12" {...line} />
      <circle cx="150" cy="70" r="12" {...line} />
      <path d="M92 62 H128 M92 70 H128 M92 78 H128" {...line} strokeWidth={2} />
      <path d="M52 134 L64 108 H156 L168 134" {...line} />
      <circle cx="90" cy="122" r="3" {...line} />
      <circle cx="130" cy="122" r="3" {...line} />
    </svg>
  );
}

export function Note({ className, style }: P) {
  return (
    <svg viewBox="0 0 40 70" className={className} style={style} aria-hidden>
      <path d="M24 6 V52 M24 6 C30 16 38 18 36 32" {...line} />
      <ellipse cx="15" cy="54" rx="10" ry="7" transform="rotate(-20 15 54)" fill="url(#gold)" />
    </svg>
  );
}

export function Notes({ className, style }: P) {
  return (
    <svg viewBox="0 0 70 70" className={className} style={style} aria-hidden>
      <path d="M22 18 L60 8 V48 M22 18 V56 M22 26 L60 16" {...line} />
      <ellipse cx="14" cy="57" rx="9" ry="7" transform="rotate(-20 14 57)" fill="url(#gold)" />
      <ellipse cx="52" cy="49" rx="9" ry="7" transform="rotate(-20 52 49)" fill="url(#gold)" />
    </svg>
  );
}

export function Star({ className, style, filled }: P & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 50 50" className={className} style={style} aria-hidden>
      <path
        d="M25 4 L31 18 L46 19 L34 29 L38 44 L25 36 L12 44 L16 29 L4 19 L19 18 Z"
        {...line}
        fill={filled ? "url(#gold)" : "none"}
        strokeWidth={filled ? 1 : 2.6}
      />
    </svg>
  );
}

export function Sparkle({ className, style }: P) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden>
      <path d="M20 0 C21.5 12 28 18.5 40 20 C28 21.5 21.5 28 20 40 C18.5 28 12 21.5 0 20 C12 18.5 18.5 12 20 0Z" fill="url(#gold)" />
    </svg>
  );
}

export function DholArt({ className, style }: P) {
  return (
    <svg viewBox="0 0 160 110" className={className} style={style} aria-hidden>
      <path d="M30 40 Q80 -10 130 40" {...line} strokeWidth={2.4} />
      <ellipse cx="30" cy="66" rx="14" ry="32" {...line} strokeWidth={3.5} />
      <ellipse cx="130" cy="66" rx="14" ry="32" {...line} strokeWidth={3.5} />
      <path d="M30 34 Q80 20 130 34 M30 98 Q80 112 130 98" {...line} />
      <path d="M38 38 L52 98 L66 32 L80 102 L94 32 L108 100 L122 36" {...line} strokeWidth={2} />
      <path d="M146 26 L158 8 M14 20 Q4 34 10 50" {...line} />
    </svg>
  );
}

export function Cocktail({ className, style }: P) {
  return (
    <svg viewBox="0 0 70 100" className={className} style={style} aria-hidden>
      <path d="M6 18 H64 L35 50 Z M35 50 V88 M20 90 H50 M44 4 L34 34" {...line} />
      <circle cx="48" cy="16" r="6" {...line} strokeWidth={2.4} />
    </svg>
  );
}

/** Small line-art marigold, the festive Indian touch. */
export function Marigold({ className, style }: P) {
  return (
    <svg viewBox="0 0 80 80" className={className} style={style} aria-hidden>
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx="40" cy="20" rx="7" ry="15" {...line} strokeWidth={2} transform={`rotate(${i * 36} 40 40)`} />
      ))}
      <circle cx="40" cy="40" r="7" fill="url(#gold)" />
    </svg>
  );
}

/** A hand-drawn gold rule. */
export function Squiggle({ className, style }: P) {
  return (
    <svg viewBox="0 0 120 12" className={className} style={style} aria-hidden>
      <path d="M2 6 Q12 0 22 6 T42 6 T62 6 T82 6 T102 6 T118 6" {...line} strokeWidth={2} />
    </svg>
  );
}

/* ── wardrobe ─────────────────────────────────────────── */

export function KurtaArt({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 120" className={className} style={style} aria-hidden>
      <path d="M38 8 L50 20 L62 8 L82 16 L96 52 L84 56 L76 38 L78 112 H22 L24 38 L16 56 L4 52 L18 16 Z" {...line} strokeWidth={2.6} />
      <path d="M50 20 V62" {...line} strokeWidth={2} />
      <path d="M46 30 h1 M46 40 h1 M46 50 h1" {...line} strokeWidth={3} />
      <path d="M24 100 H76" {...line} strokeWidth={1.6} strokeDasharray="3 5" />
    </svg>
  );
}

export function LehengaArt({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 120" className={className} style={style} aria-hidden>
      <path d="M36 6 Q50 18 64 6 L70 14 L66 34 H34 L30 14 Z" {...line} strokeWidth={2.6} />
      <path d="M34 40 H66 L94 112 Q50 120 6 112 Z" {...line} strokeWidth={2.6} />
      <path d="M50 42 L46 114 M40 42 L26 112 M60 42 L72 112" {...line} strokeWidth={1.4} />
      <path d="M10 104 Q50 112 90 104" {...line} strokeWidth={1.6} strokeDasharray="3 5" />
      <path d="M64 14 Q90 40 84 80" {...line} strokeWidth={1.4} strokeDasharray="2 4" />
    </svg>
  );
}

/* ── drum kit ─────────────────────────────────────────── */

export function KickArt({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <circle cx="50" cy="46" r="38" {...line} strokeWidth={2.6} />
      <circle cx="50" cy="46" r="31" {...line} strokeWidth={1.4} />
      <circle cx="50" cy="46" r="10" {...line} strokeWidth={1.8} />
      <path d="M22 76 L14 96 M78 76 L86 96 M40 92 H60 L56 84" {...line} strokeWidth={2.2} />
    </svg>
  );
}

export function SnareArt({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <ellipse cx="50" cy="42" rx="36" ry="10" {...line} strokeWidth={2.4} />
      <path d="M14 42 V66 Q50 82 86 66 V42" {...line} strokeWidth={2.4} />
      <path d="M26 50 V72 M50 53 V76 M74 50 V72" {...line} strokeWidth={1.6} />
      <path d="M24 8 L56 36 M80 10 L48 36" {...line} strokeWidth={2.4} />
    </svg>
  );
}

export function HiHatArt({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <path d="M12 28 Q50 14 88 28 Q50 24 12 28 Z" {...line} strokeWidth={2.2} />
      <path d="M12 36 Q50 50 88 36 Q50 40 12 36 Z" {...line} strokeWidth={2.2} />
      <path d="M50 12 V92 M36 92 H64 M50 80 L34 92 M50 80 L66 92" {...line} strokeWidth={2} />
    </svg>
  );
}

export function TomArt({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <ellipse cx="50" cy="28" rx="28" ry="9" {...line} strokeWidth={2.4} />
      <path d="M22 28 V70 Q50 84 78 70 V28" {...line} strokeWidth={2.4} />
      <path d="M32 36 V76 M50 38 V80 M68 36 V76" {...line} strokeWidth={1.4} />
      <path d="M50 80 V96" {...line} strokeWidth={2} />
    </svg>
  );
}

export function CrashArt({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <path d="M6 34 Q50 6 94 26 Q52 30 6 34 Z" {...line} strokeWidth={2.2} />
      <circle cx="50" cy="19" r="3" fill="url(#gold)" />
      <path d="M50 24 V92 M34 92 H66 M50 80 L36 92 M50 80 L64 92" {...line} strokeWidth={2} />
    </svg>
  );
}
