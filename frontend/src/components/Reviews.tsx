import { Star, Quote } from 'lucide-react'
import { reviews } from '@/lib/content'
import { directionsLink } from '@/lib/contact'
import Reveal, { RisingWords } from './Reveal'

export default function Reviews() {
  return (
    <section className="section-pad overflow-hidden bg-cream py-14 md:py-20">
      <div className="mx-auto max-w-content">
        <h2 className="font-display text-4xl text-forest sm:text-5xl lg:text-6xl">
          <RisingWords text={reviews.heading} />
        </h2>
        <Reveal delay={0.05}>
          <p className="mt-3 text-base text-muted">{reviews.description}</p>
        </Reveal>

        <div className="mt-12 grid gap-10 md:grid-cols-[minmax(0,260px)_1fr] md:items-center">
          <Reveal from="left" className="flex flex-col gap-2 border-gold/40 md:border-r md:pr-10">
            <p className="label-caps">{reviews.eyebrow}</p>
            <p className="font-display text-7xl text-forest">
              {reviews.rating}
              <span className="text-lg text-muted"> / 5</span>
            </p>
            <div className="flex gap-0.5 text-[#b98a2f]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-muted">{reviews.ratingNote}</p>
            <a href={directionsLink} target="_blank" rel="noreferrer" className="mt-1 inline-block link-vine self-start text-sm font-semibold text-forest">
              {reviews.readMoreLabel}
            </a>
            <p className="text-xs text-muted">{reviews.listingNote}</p>
          </Reveal>

          <Reveal from="right" delay={0.08}>
            <blockquote className="relative rounded-3xl border border-gold/30 bg-forest-deep p-8 text-white shadow-[0_40px_80px_-40px_rgba(16,43,36,0.9)] sm:p-12">
              <Quote className="h-9 w-9 text-gold" />
              <p className="mt-4 font-display text-2xl italic leading-snug sm:text-4xl">
                {reviews.quote}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-xs font-semibold text-forest-deep">
                  {reviews.author.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold">{reviews.author.name}</p>
                  <p className="text-xs text-white/70">{reviews.author.source}</p>
                </div>
              </div>
            </blockquote>
          </Reveal>
        </div>

        <Reveal delay={0.12}>
          <p className="mt-10 label-caps">From this guest review</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {reviews.highlights.map((h) => (
              <div key={h.label} className="rounded-2xl border border-line bg-white p-6 transition duration-500 hover:-translate-y-2 hover:border-gold hover:shadow-[0_24px_50px_-28px_rgba(16,43,36,0.7)]">
                <p className="label-caps">{h.label}</p>
                <p className="mt-2 font-display text-xl italic text-forest">{h.quote}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">{reviews.highlightsNote}</p>
        </Reveal>
      </div>
    </section>
  )
}
