import { Birds, JungleEdge } from './JungleArt'

// 12-frame walk cycles cut from the resort's own wildlife artwork.
// w/h are the size of a single frame in pixels.
const animals = {
  deer: { w: 295, h: 245 },
  fawn: { w: 209, h: 150 },
  boar: { w: 279, h: 127 },
  gaur: { w: 359, h: 201 },
  leopard: { w: 343, h: 117 },
}
export type AnimalName = keyof typeof animals

/** One walking animal, sized in em. Pass `tint` to draw it as a flat silhouette. */
export function Animal({ name, tint, scale = 1 }: { name: AnimalName; tint?: string; scale?: number }) {
  const { w, h } = animals[name]
  const src = `url(/images/jungle/${name}-walk.webp)`
  const art: React.CSSProperties = tint
    ? { backgroundColor: tint, maskImage: src, WebkitMaskImage: src, maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }
    : { backgroundImage: src, backgroundSize: '100% 100%' }
  return (
    <div className="overflow-hidden" style={{ width: `${((w * scale) / 16).toFixed(2)}em`, height: `${((h * scale) / 16).toFixed(2)}em` }}>
      <div className="walk-frames h-full" style={{ width: '1200%', ...art }} />
    </div>
  )
}

const procession: { name: AnimalName; at: number }[] = [
  { name: 'gaur', at: 0 },
  { name: 'deer', at: 0.2 },
  { name: 'fawn', at: 0.33 },
  { name: 'boar', at: 0.54 },
  { name: 'leopard', at: 0.78 },
]

function Still({ src, className, tint }: { src: string; className: string; tint?: string }) {
  const url = `url(/images/jungle/${src}.webp)`
  return (
    <div
      className={`absolute ${className}`}
      style={
        tint
          ? { backgroundColor: tint, maskImage: url, WebkitMaskImage: url, maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }
          : { backgroundImage: url, backgroundSize: '100% 100%' }
      }
    />
  )
}

/** Panorama of Koyna wildlife walking past the hills, by day or at dusk. */
export default function WildlifeScene({ time = 'day' }: { time?: 'day' | 'dusk' }) {
  const day = time === 'day'
  const tint = day ? undefined : '#0A1B15'
  const hills = day ? ['#cfe3c6', '#aacfa3', '#86b985'] : ['#8d7a3f', '#54592f', '#263f29']

  return (
    <div
      role="img"
      aria-label="Illustration of a gaur, deer, fawn, wild boar and leopard walking past the forested Koyna hills"
      className="relative h-[52em] overflow-hidden text-[5.4px] md:text-[clamp(7px,0.62vw,11px)] [--walk-time:34s] md:[--walk-time:46s]"
      style={{
        background: day
          ? 'linear-gradient(#F6F5EF, #fbf4df 60%, #eef3dc)'
          : 'linear-gradient(#102B24, #3a4a2d 42%, #a87c37 74%, #e0ad56)',
      }}
    >
      <div
        className="absolute left-[62%] top-[34%] h-[13em] w-[13em] rounded-full"
        style={{
          background: day ? '#fbe6ae' : '#f6d487',
          boxShadow: day ? '0 0 9em 4em rgba(251,226,160,.6)' : '0 0 12em 5em rgba(246,205,120,.45)',
        }}
      />
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[3em] h-[33em] w-full">
        <path fill={hills[0]} d="M0 150Q140 60 290 110T560 70T830 120T1100 50T1440 130V300H0Z" />
        <path fill={hills[1]} d="M0 210Q180 110 360 170T700 130T980 180T1240 120T1440 190V300H0Z" />
        <path fill={hills[2]} d="M0 250Q200 190 420 225T860 200T1180 235T1440 215V300H0Z" />
      </svg>
      <Birds className={day ? 'text-jungle' : 'text-night'} top={['16%', '24%', '12%', '30%', '20%']} />

      <Still src="tree-left" tint={tint} className="bottom-[3em] left-0 h-[42em] w-[46em] max-md:-left-[12em]" />
      <Still src="tree-right" tint={tint} className="bottom-[3em] right-0 h-[42em] w-[42em] max-md:-right-[8em]" />
      <Still src="monkey" tint={tint} className="bottom-[3em] left-[56%] h-[12.4em] w-[15.9em] max-md:hidden" />

      {procession.map((a) => (
        <div
          key={a.name}
          className="cross-scene absolute bottom-[3.2em] left-0"
          style={{ animationDelay: `calc(var(--walk-time) * -${a.at})` }}
        >
          <Animal name={a.name} tint={tint} />
        </div>
      ))}

      <div className={`absolute inset-x-0 bottom-0 h-[3.6em] ${day ? 'bg-jungle' : 'bg-night'}`} />
      <div className={`absolute inset-x-0 bottom-[1em] ${day ? 'text-jungle' : 'text-night'}`}>
        <JungleEdge kind="grass" className="!h-[5em]" />
      </div>
    </div>
  )
}
