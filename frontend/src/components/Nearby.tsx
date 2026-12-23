import * as Icons from 'lucide-react'
import { ExternalLink } from 'lucide-react'
import { nearby } from '@/lib/content'
import { buildMapsSearchUrl } from '@/lib/contact'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import { Birds, Fireflies, Foliage } from './JungleArt'

export default function Nearby() {
  return (
    <section id="nearby" className="section-pad relative overflow-hidden bg-forest-deep py-16 text-white md:py-24">
      <Fireflies count={14} seed={31} />
      <Birds className="text-gold/30" top={['12%', '22%', '16%']} />
      <Foliage side="left" className="-bottom-24 -left-24 w-72 opacity-70 md:w-[28rem]" />
      <div className="relative mx-auto grid max-w-content gap-10 md:grid-cols-2 md:gap-16">
        <div>
          <SectionHeading dark eyebrow={nearby.eyebrow} plain={nearby.headingPlain} italic={nearby.headingItalic} description={nearby.description} />
          <Reveal delay={0.12}>
            <a
              href={nearby.cta.href}
              {...('isExternal' in nearby.cta ? { target: '_blank', rel: 'noreferrer' } : {})}
              className="link-vine mt-7 inline-block text-sm font-semibold text-gold-soft"
            >
              {nearby.cta.label}
            </a>
          </Reveal>
        </div>

        <div className="flex flex-col gap-4">
          {nearby.places.map((place, i) => {
            const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[place.icon] ?? Icons.MapPin
            return (
              <Reveal key={place.name} from="right" delay={i * 0.12}>
                <div className="group flex items-start gap-4 rounded-2xl border border-gold/20 bg-night/60 p-6 backdrop-blur-sm transition duration-500 hover:border-gold md:hover:-translate-x-3">
                <Icon className="mt-1 h-6 w-6 shrink-0 text-gold transition duration-500 group-hover:scale-125" strokeWidth={1.5} />
                <div className="flex-1">
                  <h3 className="font-display text-2xl">{place.name}</h3>
                  <p className="mt-1 text-sm text-white/75">{place.description}</p>
                </div>
                <a
                  href={buildMapsSearchUrl(place.mapQuery)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`View ${place.name} on Google Maps`}
                  className="mt-1 flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-gold-soft"
                >
                  {place.note}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
