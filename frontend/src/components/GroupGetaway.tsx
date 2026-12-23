import { groupGetaway } from '@/lib/content'
import Reveal, { RisingWords } from './Reveal'
import { FallingLeaves, Foliage } from './JungleArt'
import { Drift, ParallaxImage } from './Motion'

export default function GroupGetaway() {
  return (
    <section className="relative overflow-hidden bg-night py-24 text-white md:py-36">
      <ParallaxImage src={groupGetaway.image.src} alt={groupGetaway.image.alt} sizes="100vw" strength={10} />
      <div className="absolute inset-0 bg-night/50" />
      <div className="absolute inset-0 bg-gradient-to-r from-night/85 to-transparent" />
      <FallingLeaves count={9} seed={14} />
      <Drift x={-60} className="pointer-events-none absolute -bottom-28 -right-10 w-72 md:-bottom-40 md:w-[36rem]">
        <Foliage side="right" className="bottom-0 right-0 w-full" />
      </Drift>

      <div className="section-pad relative mx-auto max-w-content">
        <Reveal from="left">
          <p className="label-caps flex items-center gap-3 text-gold">
            <span className="h-px w-8 bg-current" />
            {groupGetaway.eyebrow}
          </p>
        </Reveal>
        <h2 className="mt-5 max-w-2xl font-display text-4xl leading-tight sm:text-6xl">
          <RisingWords text={groupGetaway.headingPlain} />
          <br />
          <em className="font-normal italic text-gold-soft">
            <RisingWords text={groupGetaway.headingItalic} delay={0.25} />
          </em>
        </h2>
        <Reveal from="left" delay={0.2}>
          <div className="mt-6 max-w-md space-y-1 text-base text-white/90">
            {groupGetaway.description.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </Reveal>
        <div className="mt-7 flex flex-wrap gap-3">
          {groupGetaway.chips.map((chip, i) => (
            <Reveal key={chip} from="scale" delay={0.25 + i * 0.1}>
              <span className="block rounded-full border border-gold/60 bg-night/40 px-5 py-2 text-xs font-medium text-gold-soft">{chip}</span>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.4}>
          <a
            href={groupGetaway.cta.href}
            {...('isExternal' in groupGetaway.cta ? { target: '_blank', rel: 'noreferrer' } : {})}
            className="btn-gold mt-9"
          >
            {groupGetaway.cta.label}
          </a>
        </Reveal>
      </div>
    </section>
  )
}
