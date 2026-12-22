import * as Icons from 'lucide-react'
import { amenities } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Amenities() {
  return (
    <section id="amenities" className="section-pad bg-cream py-14 md:py-20">
      <div className="mx-auto max-w-content">
        <SectionHeading
          align="center"
          eyebrow={amenities.eyebrow}
          plain={amenities.headingPlain}
          italic={amenities.headingItalic}
          description={amenities.description}
        />

        <div className="mt-14 grid grid-cols-2 gap-10 sm:grid-cols-3 md:grid-cols-6">
          {amenities.items.map((item, i) => {
            const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[item.icon] ?? Icons.Sparkles
            return (
              <Reveal key={item.label} delay={i * 0.04} className="flex flex-col items-center text-center">
                <Icon className="h-6 w-6 text-forest" strokeWidth={1.5} />
                <p className="mt-3 text-sm font-semibold text-ink">{item.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{item.description}</p>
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
