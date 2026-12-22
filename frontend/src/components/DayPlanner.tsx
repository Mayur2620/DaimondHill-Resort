'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Sun, Moon } from 'lucide-react'
import { dayPlanner } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const icons = { Sun, Moon }

export default function DayPlanner() {
  const [active, setActive] = useState(0)
  const tab = dayPlanner.tabs[active]
  const Icon = icons[tab.icon as keyof typeof icons] ?? Sun

  return (
    <section className="section-pad bg-cream py-14 md:py-20">
      <div className="mx-auto max-w-content">
        <SectionHeading
          align="center"
          eyebrow={dayPlanner.eyebrow}
          plain={dayPlanner.headingPlain}
          italic={dayPlanner.headingItalic}
        />

        <div className="mt-14 grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <Reveal className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image src={dayPlanner.image.src} alt={dayPlanner.image.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              <span className="absolute bottom-4 left-4 rounded-md bg-forest-deep/80 px-3 py-2 text-xs font-semibold uppercase tracking-label text-white">
                {dayPlanner.imageCaption}
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex gap-6 border-b border-line">
              {dayPlanner.tabs.map((t, i) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`relative pb-3 text-sm font-medium transition ${
                    active === i ? 'text-forest' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t.label}
                  {active === i && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-forest" />}
                </button>
              ))}
            </div>

            <div className="mt-8">
              <Icon className="h-6 w-6 text-forest" strokeWidth={1.5} />
              <h3 className="mt-4 font-display text-3xl text-forest">{tab.heading}</h3>
              <p className="mt-4 text-base leading-relaxed text-muted">{tab.description}</p>
              <p className="mt-4 text-sm italic text-forest/80">{tab.tag}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
