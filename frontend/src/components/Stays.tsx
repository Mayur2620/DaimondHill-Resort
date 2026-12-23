import { stays } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import { FallingLeaves, Fireflies, Foliage } from './JungleArt'
import { ParallaxImage, TiltCard } from './Motion'

export default function Stays() {
  return (
    <section id="stays" className="section-pad relative overflow-hidden bg-gradient-to-b from-jungle via-forest-deep to-night py-20 text-white md:py-28">
      <Foliage side="left" className="-left-28 top-10 w-72 opacity-60 md:w-[28rem]" />
      <Foliage side="right" className="-bottom-24 -right-28 w-72 opacity-60 md:w-[28rem]" />
      <Fireflies count={18} seed={5} />
      <FallingLeaves count={5} seed={9} />

      <div className="relative mx-auto max-w-content">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading dark eyebrow={stays.eyebrow} plain={stays.headingPlain} italic={stays.headingItalic} />
          <Reveal delay={0.1} from="right">
            <p className="max-w-xs text-sm leading-relaxed text-white/75">{stays.description}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {stays.cards.map((card, i) => (
            <Reveal key={card.heading} from={i % 2 ? 'right' : 'left'} delay={i * 0.12} className={i % 2 ? 'md:mt-16' : 'md:mb-16'}>
              <TiltCard className="h-full">
                <article className="group relative overflow-hidden rounded-3xl border border-gold/30 bg-night shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] transition-colors duration-500 hover:border-gold">
                  <div className="relative h-[30rem] md:h-[36rem]">
                    <div className="absolute inset-0 transition duration-[1400ms] ease-out group-hover:scale-110">
                      <ParallaxImage src={card.image.src} alt={card.image.alt} sizes="(min-width: 768px) 50vw, 100vw" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-transparent" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
                    <p className="label-caps text-gold">{card.tag}</p>
                    <h3 className="mt-3 font-display text-3xl">{card.heading}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/80">{card.description}</p>
                    <a
                      href={card.cta.href}
                      {...('isExternal' in card.cta ? { target: '_blank', rel: 'noreferrer' } : {})}
                      className="link-vine mt-6 inline-block text-sm font-semibold text-gold-soft"
                    >
                      {card.cta.label}
                    </a>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <p className="mt-10 text-center text-xs text-white/60">{stays.footnote}</p>
        </Reveal>
      </div>
    </section>
  )
}
