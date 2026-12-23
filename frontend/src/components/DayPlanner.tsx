'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { dayPlanner } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import { Birds, Fireflies } from './JungleArt'
import { ParallaxImage } from './Motion'

const icons = { Sun, Moon }

// Light over the photo for each part of the day, and where its glow falls.
const skies = [
  { wash: 'linear-gradient(to top, rgba(255,190,105,.5), rgba(255,225,170,.18) 60%, rgba(140,175,205,.3))', left: '-12%', glow: 0.95 },
  { wash: 'linear-gradient(to top, rgba(255,240,190,.1), rgba(255,255,255,0))', left: '28%', glow: 0.6 },
  { wash: 'linear-gradient(to top, rgba(8,24,34,.84), rgba(20,38,78,.68) 60%, rgba(150,82,70,.45))', left: '66%', glow: 0.35 },
]

export default function DayPlanner() {
  const [active, setActive] = useState(0)
  const tab = dayPlanner.tabs[active]
  const Icon = icons[tab.icon as keyof typeof icons] ?? Sun
  const sky = skies[active] ?? skies[0]
  const evening = active === 2

  return (
    <section className="section-pad overflow-hidden bg-cream py-14 md:py-24">
      <div className="mx-auto max-w-content">
        <SectionHeading align="center" eyebrow={dayPlanner.eyebrow} plain={dayPlanner.headingPlain} italic={dayPlanner.headingItalic} />

        <div className="mt-14 grid items-center gap-10 md:grid-cols-[1.25fr_1fr] md:gap-16">
          <Reveal from="left" className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_40px_80px_-35px_rgba(16,43,36,0.7)]">
              <ParallaxImage src={dayPlanner.image.src} alt={dayPlanner.image.alt} sizes="(min-width: 768px) 55vw, 100vw" />
              {skies.map((s, i) => (
                <div
                  key={s.left}
                  className="absolute inset-0 transition-opacity duration-1000"
                  style={{ background: s.wash, opacity: i === active ? 1 : 0 }}
                />
              ))}
              <motion.div
                initial={false}
                animate={{ left: sky.left, opacity: sky.glow }}
                transition={{ duration: 1.4, ease: [0.45, 0, 0.2, 1] }}
                className="absolute -top-[45%] aspect-square w-[55%] rounded-full bg-[radial-gradient(closest-side,rgba(255,236,180,0.95),rgba(255,214,130,0.4)_50%,transparent)]"
                aria-hidden="true"
              />
              {evening ? <Fireflies count={16} seed={21} /> : <Birds className="text-night/80" top={['14%', '22%']} />}
              <span className="absolute bottom-4 left-4 rounded-full bg-night/80 px-4 py-2 text-xs font-semibold uppercase tracking-label text-gold-soft">
                {dayPlanner.imageCaption}
              </span>
            </div>
          </Reveal>

          <Reveal from="right" delay={0.1}>
            <div className="flex gap-1 rounded-full border border-gold/50 bg-white p-1">
              {dayPlanner.tabs.map((t, i) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={active === i}
                  className={`relative flex-1 rounded-full py-2.5 text-sm font-medium transition-colors duration-300 ${
                    active === i ? 'text-gold-soft' : 'text-muted hover:text-forest'
                  }`}
                >
                  {active === i && (
                    <motion.span layoutId="day-tab" className="absolute inset-0 rounded-full bg-forest-deep" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                  )}
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-8 min-h-[17rem]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab.label}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.35 }}
                >
                  <Icon className="h-7 w-7 text-gold-deep" strokeWidth={1.5} />
                  <h3 className="mt-4 font-display text-3xl text-forest md:text-4xl">{tab.heading}</h3>
                  <p className="mt-4 text-base leading-relaxed text-muted">{tab.description}</p>
                  <p className="mt-5 font-display text-lg italic text-gold-deep">{tab.tag}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
