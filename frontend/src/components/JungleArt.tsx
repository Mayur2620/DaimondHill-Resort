// Hand-generated SVG jungle artwork. Shapes come from a seeded sequence and are
// rounded, so the server and browser always render identical markup.
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 48271) % 2147483647
    return s / 2147483647
  }
}
const r1 = (n: number) => Math.round(n * 10) / 10

function frondPath(seed: number, pairs: number) {
  const rnd = seeded(seed)
  const at = (t: number) => {
    const u = 1 - t
    return [u * u * 10 + 2 * u * t * 130 + t * t * 395, u * u * 292 + 2 * u * t * 70 + t * t * 95]
  }
  let d = 'M8 294 Q130 66 396 94 Q132 78 15 296Z'
  for (let i = 0; i < pairs; i++) {
    const t = 0.1 + (i / pairs) * 0.9
    const [x, y] = at(t)
    const [x2, y2] = at(Math.min(1, t + 0.01))
    const heading = Math.atan2(y2 - y, x2 - x)
    const len = 125 * Math.sin(Math.PI * (t * 0.8 + 0.14)) * (0.88 + rnd() * 0.24)
    for (const side of [-1, 1]) {
      const a = heading + side * (1.05 - t * 0.6)
      const tx = x + Math.cos(a) * len
      const ty = y + Math.sin(a) * len + len * 0.2
      const mx = (x + tx) / 2
      const my = (y + ty) / 2 - len * 0.07
      const nx = -Math.sin(a) * len * 0.085
      const ny = Math.cos(a) * len * 0.085
      d += `M${r1(x)} ${r1(y)}Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tx)} ${r1(ty)}Q${r1(mx - nx)} ${r1(my - ny)} ${r1(x)} ${r1(y)}Z`
    }
  }
  return d
}

/** Shared shapes, rendered once per page and reused through <use>. */
export function JungleDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <path id="frond-0" d={frondPath(11, 24)} />
        <path id="frond-1" d={frondPath(77, 19)} />
        <path id="edge-grass" d={grassPath(5, 230)} />
        <path id="edge-canopy" d={canopyPath(29)} />
      </defs>
    </svg>
  )
}

export function Frond({ className = '', variant = 0, style }: { className?: string; variant?: 0 | 1; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 420 300" className={className} style={style} fill="currentColor" aria-hidden="true">
      <use href={`#frond-${variant}`} />
    </svg>
  )
}

/** A cluster of swaying palm fronds growing in from one side. */
export function Foliage({ side, className = '' }: { side: 'left' | 'right'; className?: string }) {
  return (
    <div className={`pointer-events-none absolute ${className}`} aria-hidden="true">
      <div className={side === 'right' ? '-scale-x-100' : ''}>
        <div className="relative aspect-square w-full">
          {[
            { v: 1, c: 'text-[#1d5230]', rot: -38, d: '-2s', w: '92%' },
            { v: 0, c: 'text-[#123f24]', rot: 8, d: '-4s', w: '100%' },
            { v: 1, c: 'text-[#0a2417]', rot: 42, d: '0s', w: '88%' },
          ].map((f) => (
            <div key={f.rot} className="absolute bottom-[30%] left-[-6%]" style={{ width: f.w, transform: `rotate(${f.rot}deg)`, transformOrigin: '2% 98%' }}>
              <div className="sway" style={{ animationDelay: f.d, transformOrigin: '2% 98%' }}>
                <Frond variant={f.v as 0 | 1} className={`w-full ${f.c}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function grassPath(seed: number, count: number) {
  const rnd = seeded(seed)
  let d = 'M0 78H1920V91H0Z'
  for (let i = 0; i < count; i++) {
    const x = (i / count) * 1920 + rnd() * 12
    const tall = 0.5 + 0.5 * Math.sin(x / 95) * Math.sin(x / 37)
    const h = 14 + rnd() * 30 + tall * 30
    const lean = (rnd() - 0.5) * 34
    const w = 2.5 + rnd() * 3
    d += `M${r1(x - w)} 82Q${r1(x - w * 0.4 + lean * 0.2)} ${r1(82 - h * 0.55)} ${r1(x + lean)} ${r1(82 - h)}Q${r1(x + w + lean * 0.3)} ${r1(82 - h * 0.5)} ${r1(x + w)} 82Z`
  }
  return d
}
function canopyPath(seed: number) {
  const rnd = seeded(seed)
  let d = 'M0 0H1920V14H0Z'
  const leaf = (x: number, y: number, len: number, a: number) => {
    const tx = x + Math.sin(a) * len
    const ty = y + Math.cos(a) * len
    const nx = Math.cos(a) * len * 0.24
    const ny = -Math.sin(a) * len * 0.24
    const mx = x + (tx - x) * 0.45
    const my = y + (ty - y) * 0.45
    d += `M${r1(x)} ${r1(y)}Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tx)} ${r1(ty)}Q${r1(mx - nx)} ${r1(my - ny)} ${r1(x)} ${r1(y)}Z`
  }
  for (let i = 0; i < 150; i++) leaf(i * 12.9, 6 + rnd() * 9, 24 + rnd() * 26, (rnd() - 0.5) * 1.5)
  for (let v = 0; v < 15; v++) {
    const x = 50 + v * 128 + rnd() * 60
    const len = 34 + rnd() * 48
    d += `M${r1(x)} 0H${r1(x + 1.8)}V${r1(len)}H${r1(x)}Z`
    for (let y = 26; y < len; y += 9) leaf(x + 1, y, 12, y % 2 ? 1 : -1)
    leaf(x + 1, len - 2, 14, 0)
  }
  return d
}

/**
 * Organic divider between sections. `grass` grows up into the section above it;
 * `canopy` hangs leaves and vines down over the section below it.
 * Set the drawn colour with text-*, and the colour behind it with bg-*.
 */
export function JungleEdge({ kind, className = '' }: { kind: 'grass' | 'canopy'; className?: string }) {
  return (
    <svg
      viewBox="0 0 1920 90"
      preserveAspectRatio={kind === 'grass' ? 'xMidYMax slice' : 'xMidYMin slice'}
      className={`relative -mb-px block h-16 w-full md:h-[90px] ${className}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <use href={`#edge-${kind}`} />
    </svg>
  )
}

export function Bird({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 60 40" className={className} style={style} fill="currentColor" aria-hidden="true">
      <path d="M20 20Q32 15 43 18L49 20L43 22Q32 26 20 21L11 24L13 20Z" />
      <path className="flap" d="M37 20Q33 7 18 1Q21 12 26 20Z" />
    </svg>
  )
}

export function Birds({ className = '', top = ['12%', '20%', '16%'] }: { className?: string; top?: string[] }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {top.map((t, i) => (
        <div key={i} className="fly-across absolute left-0" style={{ top: t, animationDelay: `${-3 - i * 2.4 - (i > 2 ? 13 : 0)}s` }}>
          <Bird className={i % 2 ? 'w-7 md:w-9' : 'w-9 md:w-12'} />
        </div>
      ))}
    </div>
  )
}

export function Fireflies({ count = 14, seed = 3 }: { count?: number; seed?: number }) {
  const rnd = seeded(seed * 7919)
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="firefly"
          style={{
            left: `${r1(rnd() * 96 + 2)}%`,
            top: `${r1(rnd() * 88 + 6)}%`,
            animationDelay: `-${r1(rnd() * 9)}s`,
            animationDuration: `${r1(7 + rnd() * 6)}s`,
          }}
        />
      ))}
    </div>
  )
}

export function FallingLeaves({ count = 7, seed = 2 }: { count?: number; seed?: number }) {
  const rnd = seeded(seed * 6121)
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`leaf-fall ${i % 3 ? 'text-[#7fa845]' : 'text-gold'}`}
          style={{
            left: `${r1(rnd() * 96)}%`,
            animationDelay: `-${r1(rnd() * 14)}s`,
            animationDuration: `${r1(12 + rnd() * 9)}s`,
          }}
        >
          <svg viewBox="0 0 20 30" className="w-3 md:w-4" fill="currentColor">
            <path d="M10 0Q21 12 11 25L10 30L9 25Q-1 12 10 0Z" />
          </svg>
        </span>
      ))}
    </div>
  )
}
