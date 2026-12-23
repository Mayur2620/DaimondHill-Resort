import { MapPin, Phone } from 'lucide-react'
import { location } from '@/lib/content'
import { contactInfo, callLink, directionsLink } from '@/lib/contact'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import { ParallaxImage } from './Motion'

export default function Location() {
  return (
    <section className="section-pad overflow-hidden bg-cream-soft py-16 md:py-24">
      <div className="mx-auto grid max-w-content items-center gap-20 md:grid-cols-2 md:gap-16">
        <Reveal from="left" className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_40px_80px_-35px_rgba(16,43,36,0.7)]">
            <ParallaxImage src={location.image.src} alt={location.image.alt} sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
          <div className="absolute inset-x-6 -bottom-8 flex items-center gap-3 rounded-2xl border border-gold/50 bg-white px-5 py-4 shadow-lg">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest/10 text-forest">
              <MapPin className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{location.cardLabel}</p>
              <p className="text-xs text-muted">{location.cardSub}</p>
            </div>
          </div>
        </Reveal>

        <div>
          <SectionHeading eyebrow={location.eyebrow} plain={location.headingPlain} italic={location.headingItalic} description={location.description} />

          <Reveal delay={0.1}>
            <div className="mt-6 flex items-start gap-3 text-sm text-ink">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <p>
                {contactInfo.resortName}
                <br />
                {contactInfo.address.line1}
                <br />
                {contactInfo.address.line2}
              </p>
            </div>
            <div className="mt-3 flex items-center gap-3 text-sm text-ink">
              <Phone className="h-4 w-4 shrink-0 text-forest" />
              <a href={callLink}>{contactInfo.phoneDisplay}</a>
            </div>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <a
                href={directionsLink}
                target="_blank"
                rel="noreferrer"
                className="btn-gold"
              >
                {location.callToAction.label}
              </a>
              <a
                href={location.secondaryAction.href}
                {...('isExternal' in location.secondaryAction ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="link-vine text-sm font-semibold text-forest"
              >
                {location.secondaryAction.label}
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-5 text-xs text-muted">{location.footnote}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
