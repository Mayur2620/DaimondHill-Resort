import { Star, Quote } from 'lucide-react'
import { reviews } from '@/lib/content'
import Reveal from './Reveal'

export default function Reviews() {
  return (
    <section className="section-pad bg-cream py-14 md:py-20">
      <div className="mx-auto max-w-content">
        <Reveal>
          <h2 className="font-display text-4xl text-forest sm:text-5xl">{reviews.heading}</h2>
        </Reveal>
        <Reveal delay={0.05}>
          <p className="mt-3 text-base text-muted">{reviews.description}</p>
        </Reveal>

        <div className="mt-12 grid gap-10 md:grid-cols-[minmax(0,260px)_1fr] md:items-center">
          <Reveal className="flex flex-col gap-2 border-line md:border-r md:pr-10">
            <p className="label-caps">{reviews.eyebrow}</p>
            <p className="font-display text-5xl text-forest">
              {reviews.rating}
              <span className="text-lg text-muted"> / 5</span>
            </p>
            <div className="flex gap-0.5 text-forest">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-muted">{reviews.ratingNote}</p>
            <a href="#" className="mt-1 inline-block border-b border-forest pb-0.5 text-sm font-semibold text-forest">
              {reviews.readMoreLabel}
            </a>
            <p className="text-xs text-muted">{reviews.listingNote}</p>
          </Reveal>

          <Reveal delay={0.08}>
            <blockquote className="relative rounded-2xl bg-cream-soft p-8 sm:p-10">
              <Quote className="h-8 w-8 text-forest/30" />
              <p className="mt-4 font-display text-2xl italic leading-snug text-forest sm:text-3xl">
                {reviews.quote}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-xs font-semibold text-white">
                  {reviews.author.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{reviews.author.name}</p>
                  <p className="text-xs text-muted">{reviews.author.source}</p>
                </div>
              </div>
            </blockquote>
          </Reveal>
        </div>

        <Reveal delay={0.12}>
          <p className="mt-10 label-caps">From this guest review</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {reviews.highlights.map((h) => (
              <div key={h.label} className="rounded-xl bg-cream-soft p-6">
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
