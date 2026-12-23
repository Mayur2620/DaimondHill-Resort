import { Waves, Mountain, Sun, Users, Leaf } from 'lucide-react'
import { about } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import { Foliage } from './JungleArt'
import { Drift, ParallaxImage } from './Motion'

const pillarIcons = [Waves, Mountain, Sun, Users]

export default function About() {
  return (
    <section className="section-pad relative overflow-hidden bg-cream py-20 md:py-28">
      <Foliage side="right" className="-right-24 -top-32 w-72 -scale-y-100 opacity-[0.12] md:w-[30rem]" />

      <div className="relative mx-auto grid max-w-content items-center gap-14 md:grid-cols-2 md:gap-16">
        <div>
          <SectionHeading
            eyebrow={about.eyebrow}
            plain={about.headingPlain}
            italic={about.headingItalic}
            description={[about.intro, about.body]}
          />
          <Reveal delay={0.25}>
            <a href={about.cta.href} className="link-vine mt-8 inline-block text-sm font-semibold text-forest">
              {about.cta.label}
            </a>
          </Reveal>
        </div>

        <Reveal from="right" delay={0.1} className="relative">
          <div className="group relative ml-auto aspect-[4/5] w-[86%] overflow-hidden rounded-t-full rounded-b-3xl shadow-[0_40px_80px_-30px_rgba(16,43,36,0.6)]">
            <ParallaxImage src={about.images.main.src} alt={about.images.main.alt} sizes="(min-width: 768px) 520px, 90vw" />
          </div>
          <div className="pointer-events-none absolute -right-3 -top-3 aspect-[4/5] w-[86%] rounded-t-full rounded-b-3xl border border-gold" aria-hidden="true" />
          <Drift y={34} className="absolute -bottom-6 left-0 w-1/2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-4 border-cream shadow-xl">
              <ParallaxImage src={about.images.secondary.src} alt={about.images.secondary.alt} sizes="280px" strength={6} />
            </div>
          </Drift>
        </Reveal>
      </div>

      <Reveal>
        <p className="mx-auto mt-12 flex max-w-content items-center justify-end gap-2 text-sm italic text-muted">
          <Leaf className="h-4 w-4 text-gold-deep" /> {about.images.caption}
        </p>
      </Reveal>

      <div className="mx-auto mt-8 grid max-w-content grid-cols-2 gap-4 border-t border-gold/40 pt-10 sm:grid-cols-4">
        {about.pillars.map((pillar, i) => {
          const Icon = pillarIcons[i] ?? Leaf
          return (
            <Reveal key={pillar.label} delay={i * 0.1}>
              <div className="group flex flex-col items-center gap-3 text-center text-sm text-ink">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 text-forest transition duration-500 group-hover:-translate-y-1 group-hover:bg-forest group-hover:text-gold">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                {pillar.label}
              </div>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
