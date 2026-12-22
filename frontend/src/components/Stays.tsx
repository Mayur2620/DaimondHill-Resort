import Image from 'next/image'
import { stays } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Stays() {
  return (
    <section id="stays" className="section-pad bg-cream-soft py-14 md:py-20">
      <div className="mx-auto max-w-content">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow={stays.eyebrow}
            plain={stays.headingPlain}
            italic={stays.headingItalic}
          />
          <Reveal delay={0.1}>
            <p className="max-w-xs text-sm text-muted">{stays.description}</p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {stays.cards.map((card, i) => (
            <Reveal key={card.heading} delay={i * 0.08}>
              <article className="group overflow-hidden rounded-2xl bg-white shadow-sm">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={card.image.src}
                    alt={card.image.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-7">
                  <p className="label-caps">{card.tag}</p>
                  <h3 className="mt-2 font-display text-2xl text-forest">{card.heading}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{card.description}</p>
                  <a
                    href={card.cta.href}
                    {...('isExternal' in card.cta ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="mt-5 inline-block border-b border-forest pb-1 text-sm font-semibold text-forest"
                  >
                    {card.cta.label}
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <p className="mt-8 text-center text-xs text-muted">{stays.footnote}</p>
        </Reveal>
      </div>
    </section>
  )
}
