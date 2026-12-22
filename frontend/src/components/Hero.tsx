import Image from 'next/image'
import { Leaf, Waves } from 'lucide-react'
import { hero } from '@/lib/content'
import Reveal from './Reveal'
import BookingWidget from './BookingWidget'

export default function Hero() {
  return (
    <section id="resort" className="relative">
      <div className="relative h-[82vh] min-h-[560px] w-full overflow-hidden sm:h-[88vh]">
        <Image
          src={hero.image}
          alt="Aerial view of the river and green hills surrounding Diamond Hill Resort"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/40" />

        <div className="relative z-10 mx-auto flex h-full max-w-content flex-col justify-center px-6 pt-20 md:px-10 lg:px-16">
          <Reveal>
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-label text-white/90">
              <span className="h-px w-8 bg-white/70" />
              {hero.eyebrow}
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="max-w-2xl font-display text-4xl leading-[1.08] text-white sm:text-6xl md:text-7xl lg:text-8xl">
              {hero.headingPlain}
              <br />
              <em className="italic font-normal text-white/90">{hero.headingItalic}</em>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-6 max-w-md text-sm text-white/85 sm:text-base">{hero.description}</p>
          </Reveal>
          <Reveal delay={0.22}>
            <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5">
              <a
                href={hero.primaryCta.href}
                className="rounded-md bg-white px-6 py-3 text-sm font-semibold text-forest transition hover:bg-cream"
              >
                {hero.primaryCta.label}
              </a>
              <a
                href={hero.secondaryCta.href}
                className="text-sm font-semibold text-white underline underline-offset-4"
              >
                {hero.secondaryCta.label}
              </a>
            </div>
          </Reveal>

          <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 text-center text-[10px] uppercase tracking-label text-white/80 md:flex lg:right-16">
            <span className="flex h-20 w-20 items-center justify-center rounded-full border border-white/40 text-center leading-tight">
              <Leaf className="mb-0.5 h-4 w-4" />
            </span>
            <span className="max-w-[90px]">Nature stays closer</span>
          </div>

          <div className="absolute inset-x-6 bottom-8 flex items-center justify-between text-xs text-white/75 md:inset-x-10 lg:inset-x-16">
            <span className="flex items-center gap-2">
              <Waves className="h-3.5 w-3.5" /> {hero.footLeft}
            </span>
            <span className="hidden sm:inline">{hero.footRight}</span>
          </div>
        </div>
      </div>

      <div className="section-pad">
        <BookingWidget />
      </div>
    </section>
  )
}
