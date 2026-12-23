'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { Leaf, Waves } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { hero } from '@/lib/content'
import Reveal, { RisingWords } from './Reveal'
import BookingWidget from './BookingWidget'
import { Birds, FallingLeaves, Foliage } from './JungleArt'

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const k = still ? 0 : 1
  // Scrolling "walks into" the jungle: the photo zooms while the palms part.
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1 + 0.22 * k])
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', `${14 * k}%`])
  const leftX = useTransform(scrollYProgress, [0, 1], ['0%', `${-75 * k}%`])
  const rightX = useTransform(scrollYProgress, [0, 1], ['0%', `${75 * k}%`])
  const palmScale = useTransform(scrollYProgress, [0, 1], [1, 1 + 0.35 * k])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 150 * k])
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 1 - k])

  return (
    <section id="resort" className="relative bg-cream">
      <div ref={ref} className="relative h-[92vh] min-h-[600px] w-full overflow-hidden bg-night">
        <motion.div style={{ scale: photoScale, y: photoY }} className="absolute inset-0">
          <Image
            src={hero.image}
            alt="Aerial view of the river and green hills surrounding Diamond Hill Resort"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/20 to-night/80" />
        <div className="absolute inset-0 bg-gradient-to-r from-night/65 to-transparent" />
        <div className="mist top-[8%]" aria-hidden="true" />
        <div className="mist bottom-[2%] [animation-delay:-14s] [animation-duration:30s]" aria-hidden="true" />
        <Birds className="text-night/80" top={['17%', '24%', '13%', '30%']} />
        <FallingLeaves count={8} />

        <motion.div style={{ x: leftX, scale: palmScale }} className="pointer-events-none absolute inset-0 origin-bottom-left">
          <Foliage side="left" className="-bottom-28 -left-16 w-56 md:-bottom-44 md:w-[30rem]" />
        </motion.div>
        <motion.div style={{ x: rightX, scale: palmScale }} className="pointer-events-none absolute inset-0 origin-bottom-right">
          <Foliage side="right" className="-bottom-28 -right-16 w-64 md:-bottom-40 md:w-[36rem]" />
          <Foliage side="right" className="-right-24 -top-24 hidden w-80 -scale-y-100 lg:block" />
        </motion.div>

        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="relative z-10 mx-auto flex h-full max-w-content flex-col justify-center px-6 pt-16 md:px-10 lg:px-16"
        >
          <Reveal>
            <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-label text-gold-soft">
              <span className="h-px w-10 bg-gold" />
              {hero.eyebrow}
            </p>
          </Reveal>
          <h1 className="max-w-3xl font-display text-5xl leading-[1.05] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-7xl lg:text-[6.5rem]">
            <RisingWords text={hero.headingPlain} delay={0.15} />
            <br />
            <em className="font-normal italic text-gold-soft">
              <RisingWords text={hero.headingItalic} delay={0.45} />
            </em>
          </h1>
          <Reveal delay={0.6}>
            <p className="mt-6 max-w-md text-base text-white/90 sm:text-lg">{hero.description}</p>
          </Reveal>
          <Reveal delay={0.75}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a href={hero.primaryCta.href} className="btn-gold">
                {hero.primaryCta.label}
              </a>
              <a href={hero.secondaryCta.href} className="btn-line border-white/50 text-white backdrop-blur-sm hover:border-white hover:bg-white/10">
                {hero.secondaryCta.label}
              </a>
            </div>
          </Reveal>
        </motion.div>

        <div className="absolute inset-x-6 bottom-20 z-10 mx-auto hidden max-w-content items-center justify-between text-xs text-white/85 md:inset-x-10 md:bottom-24 lg:px-6 [@media(min-height:840px)]:flex">
          <span className="flex items-center gap-2">
            <Waves className="h-3.5 w-3.5 text-gold" /> {hero.footLeft}
          </span>
          <span className="hidden items-center gap-2 sm:flex">
            <Leaf className="h-3.5 w-3.5 text-gold" /> {hero.footRight}
          </span>
        </div>
      </div>

      <div className="section-pad">
        <BookingWidget />
      </div>
    </section>
  )
}
