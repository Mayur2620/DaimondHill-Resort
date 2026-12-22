import Image from 'next/image'
import { Waves, Mountain, Sun, Users, Leaf } from 'lucide-react'
import { about } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const pillarIcons = [Waves, Mountain, Sun, Users]

export default function About() {
  return (
    <section className="section-pad bg-cream py-14 md:py-20">
      <div className="mx-auto grid max-w-content items-center gap-12 md:grid-cols-2 md:gap-16">
        <SectionHeading
          eyebrow={about.eyebrow}
          plain={about.headingPlain}
          italic={about.headingItalic}
          description={[about.intro, about.body]}
        />

        <Reveal delay={0.1} className="relative">
          <div className="relative ml-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl sm:aspect-[5/4]">
            <Image src={about.images.main.src} alt={about.images.main.alt} fill className="object-cover" sizes="(min-width: 768px) 420px, 90vw" />
          </div>
          <div className="relative -mt-16 ml-0 aspect-[4/3] w-2/5 overflow-hidden rounded-xl border-4 border-cream shadow-lg sm:-mt-20">
            <Image src={about.images.secondary.src} alt={about.images.secondary.alt} fill className="object-cover" sizes="200px" />
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm italic text-muted">
            <Leaf className="h-4 w-4 text-forest" /> {about.images.caption}
          </p>
        </Reveal>
      </div>

      <Reveal delay={0.1}>
        <div className="mx-auto mt-6 max-w-content">
          <a href={about.cta.href} className="inline-block border-b border-forest pb-1 text-sm font-semibold text-forest">
            {about.cta.label}
          </a>
        </div>
      </Reveal>

      <div className="mx-auto mt-6 max-w-content border-t border-line pt-10">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {about.pillars.map((pillar, i) => {
            const Icon = pillarIcons[i] ?? Leaf
            return (
              <Reveal key={pillar.label} delay={i * 0.05}>
                <div className="flex items-center justify-center gap-2 text-center text-sm text-ink sm:justify-start">
                  <Icon className="h-4 w-4 shrink-0 text-forest" strokeWidth={1.5} />
                  <span>{pillar.label}</span>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>

      <Reveal delay={0.18}>
        <div className="relative -mx-6 mt-6 overflow-hidden md:-mx-10 lg:-mx-16">
          <div className="relative aspect-[2172/471] w-full">
            <Image
              src="/images/wildlife-strip.png"
              alt="Illustrated silhouettes of deer, gaur, wild boar, leopard, langur, and peacock roaming the forested hills near Diamond Hill Resort"
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      </Reveal>
    </section>
  )
}
