'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { experiences } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import { Fireflies, Foliage } from './JungleArt'

export default function Experiences() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [distance, setDistance] = useState(0)

  // On roomy screens the section pins and scrolling slides the cards sideways.
  // Everywhere else it is a normal swipeable row.
  useEffect(() => {
    const roomy = window.matchMedia('(min-width: 1024px) and (min-height: 640px)')
    const measure = () => {
      const el = track.current
      setDistance(el && roomy.matches && !reduced ? Math.max(0, el.scrollWidth - document.documentElement.clientWidth) : 0)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [reduced])

  const pinned = distance > 0
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useSpring(useTransform(scrollYProgress, [0.04, 0.96], [0, -distance]), { stiffness: 140, damping: 28 })

  return (
    <section
      ref={section}
      id="experiences"
      className="relative bg-forest-deep text-white"
      style={pinned ? { height: `calc(100vh + ${Math.round(distance * 1.3)}px)` } : undefined}
    >
      <div className={`relative flex flex-col justify-center overflow-hidden ${pinned ? 'sticky top-0 h-screen pb-6 pt-24' : 'py-16 md:py-20'}`}>
        <Fireflies count={16} seed={12} />
        <Foliage side="right" className="-right-24 -top-20 w-72 -scale-y-100 opacity-50 md:w-[26rem]" />

        <div className="section-pad relative mx-auto w-full max-w-content">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading dark eyebrow={experiences.eyebrow} plain={experiences.headingPlain} italic={experiences.headingItalic} />
            <Reveal delay={0.1} from="right">
              <p className="max-w-xs text-sm leading-relaxed text-white/75">{experiences.description}</p>
            </Reveal>
          </div>
        </div>

        <div className={`relative mt-8 ${pinned ? '' : 'snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]'}`}>
          <motion.div
            ref={track}
            style={{ x: pinned ? x : 0 }}
            className="flex w-max gap-5 px-6 md:gap-8 md:px-10 lg:px-[max(4rem,calc((100vw-1280px)/2+4rem))]"
          >
            {experiences.cards.map((card, i) => (
              <article
                key={card.heading}
                className="group relative h-[26rem] w-[80vw] shrink-0 snap-center overflow-hidden rounded-3xl border border-gold/25 transition-colors duration-500 hover:border-gold sm:w-[60vw] lg:h-[min(52vh,34rem)] lg:w-[min(56vw,56rem)]"
              >
                <Image
                  src={card.image.src}
                  alt={card.image.alt}
                  fill
                  sizes="(min-width: 1024px) 56vw, 80vw"
                  className="object-cover transition duration-[1600ms] ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-night via-night/35 to-transparent" />
                <span className="absolute right-6 top-4 font-display text-6xl italic text-white/50" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
                  <p className="label-caps text-gold">{card.tag}</p>
                  <h3 className="mt-2 font-display text-2xl md:text-3xl">{card.heading}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">{card.description}</p>
                </div>
              </article>
            ))}
          </motion.div>
        </div>

        <div className="section-pad relative mx-auto mt-8 w-full max-w-content">
          <div className="flex flex-col items-start justify-between gap-4 border-t border-gold/30 pt-6 sm:flex-row sm:items-center">
            <p className="text-sm text-white/75">{experiences.footNote}</p>
            <a
              href={experiences.footCta.href}
              {...('isExternal' in experiences.footCta ? { target: '_blank', rel: 'noreferrer' } : {})}
              className="link-vine text-sm font-semibold text-gold-soft"
            >
              {experiences.footCta.label}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
