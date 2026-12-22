import Image from 'next/image'
import { experiences } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Experiences() {
  return (
    <section id="experiences" className="bg-forest-deep py-14 text-white md:py-20">
      <div className="section-pad mx-auto max-w-content">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            dark
            eyebrow={experiences.eyebrow}
            plain={experiences.headingPlain}
            italic={experiences.headingItalic}
          />
          <Reveal delay={0.1}>
            <p className="max-w-xs text-sm text-white/75">{experiences.description}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {experiences.cards.map((card, i) => (
            <Reveal key={card.heading} delay={i * 0.08}>
              <div>
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                  <Image
                    src={card.image.src}
                    alt={card.image.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <p className="mt-5 label-caps text-white/60">{card.tag}</p>
                <h3 className="mt-2 font-display text-xl">{card.heading}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{card.description}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 sm:flex-row sm:items-center">
            <p className="text-sm text-white/70">{experiences.footNote}</p>
            <a
              href={experiences.footCta.href}
              {...('isExternal' in experiences.footCta ? { target: '_blank', rel: 'noreferrer' } : {})}
              className="border-b border-white pb-1 text-sm font-semibold"
            >
              {experiences.footCta.label}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
