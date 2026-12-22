import * as Icons from 'lucide-react'
import { ExternalLink } from 'lucide-react'
import { nearby } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Nearby() {
  return (
    <section id="nearby" className="section-pad bg-cream-soft py-14 md:py-20">
      <div className="mx-auto grid max-w-content gap-10 md:grid-cols-2 md:gap-16">
        <div>
          <SectionHeading eyebrow={nearby.eyebrow} plain={nearby.headingPlain} italic={nearby.headingItalic} description={nearby.description} />
          <Reveal delay={0.12}>
            <a
              href={nearby.cta.href}
              {...('isExternal' in nearby.cta ? { target: '_blank', rel: 'noreferrer' } : {})}
              className="mt-6 inline-block border-b border-forest pb-1 text-sm font-semibold text-forest"
            >
              {nearby.cta.label}
            </a>
          </Reveal>
        </div>

        <div className="flex flex-col divide-y divide-line">
          {nearby.places.map((place, i) => {
            const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[place.icon] ?? Icons.MapPin
            return (
              <Reveal key={place.name} delay={i * 0.06} className="flex items-start gap-4 py-5 first:pt-0">
                <Icon className="mt-1 h-5 w-5 shrink-0 text-forest" strokeWidth={1.5} />
                <div className="flex-1">
                  <h3 className="font-display text-xl text-forest">{place.name}</h3>
                  <p className="mt-1 text-sm text-muted">{place.description}</p>
                </div>
                <a
                  href={contactMapsLink}
                  className="mt-1 flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-forest"
                >
                  {place.note}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const contactMapsLink = '#find-us'
