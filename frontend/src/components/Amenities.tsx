import * as Icons from 'lucide-react'
import { amenities } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import { Foliage } from './JungleArt'

export default function Amenities() {
  return (
    <section id="amenities" className="section-pad relative overflow-hidden bg-cream py-14 md:py-20">
      <Foliage side="left" className="-bottom-20 -left-24 w-72 opacity-[0.12] md:w-[28rem]" />
      <div className="relative mx-auto max-w-content">
        <SectionHeading
          align="center"
          eyebrow={amenities.eyebrow}
          plain={amenities.headingPlain}
          italic={amenities.headingItalic}
          description={amenities.description}
        />

        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {amenities.items.map((item, i) => {
            const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[item.icon] ?? Icons.Sparkles
            return (
              <Reveal key={item.label} from="scale" delay={(i % 3) * 0.1} className="h-full">
                <div className="group relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-line bg-white px-4 py-9 text-center transition duration-500 hover:-translate-y-2 hover:border-gold hover:shadow-[0_30px_60px_-30px_rgba(16,43,36,0.7)]">
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-forest-deep transition-transform duration-500 ease-out group-hover:scale-y-100" aria-hidden="true" />
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 text-forest transition duration-500 group-hover:rotate-[360deg] group-hover:text-gold">
                    <Icon className="h-6 w-6" strokeWidth={1.5} />
                  </span>
                  <p className="relative mt-5 font-display text-lg text-forest transition-colors duration-500 group-hover:text-white">{item.label}</p>
                  <p className="relative mt-2 text-xs leading-relaxed text-muted transition-colors duration-500 group-hover:text-white/80">{item.description}</p>
                </div>
              </Reveal>
            )
          })}
        </div>

        <Reveal delay={0.2}>
          <p className="mt-10 text-center text-xs text-muted">{amenities.footnote}</p>
        </Reveal>
      </div>
    </section>
  )
}
