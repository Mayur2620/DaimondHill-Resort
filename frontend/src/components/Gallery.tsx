'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Expand, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { gallery } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Gallery() {
  const [activeFilter, setActiveFilter] = useState(gallery.filters[0])
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const photos = gallery.photos
  const visible = photos.slice(0, 8)

  function openLightbox(i: number) {
    setLightboxIndex(i)
  }
  function closeLightbox() {
    setLightboxIndex(null)
  }
  function step(delta: number) {
    setLightboxIndex((i) => {
      if (i === null) return i
      return (i + delta + photos.length) % photos.length
    })
  }

  return (
    <section id="gallery" className="section-pad bg-cream-soft py-14 md:py-20">
      <div className="mx-auto max-w-content">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow={gallery.eyebrow} plain={gallery.headingPlain} italic={gallery.headingItalic} description={gallery.description} />

          <Reveal delay={0.1}>
            <div className="flex flex-wrap gap-5">
              {gallery.filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActiveFilter(f)}
                  className={`border-b pb-1 text-sm transition ${
                    activeFilter === f ? 'border-forest text-forest font-semibold' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
          {visible.map((photo, i) => (
            <Reveal key={photo.caption} delay={(i % 4) * 0.05} className={i === 1 ? 'col-span-2 row-span-2' : ''}>
              <button
                type="button"
                onClick={() => openLightbox(i)}
                className="group relative block aspect-square w-full overflow-hidden rounded-xl"
              >
                <Image
                  src={photo.src}
                  alt={photo.caption}
                  fill
                  sizes="(min-width: 640px) 25vw, 50vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent p-3 text-xs text-white">
                  {photo.caption}
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </button>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-xs italic text-muted">{gallery.footnote}</p>
            <button
              type="button"
              onClick={() => openLightbox(0)}
              className="rounded-md border border-forest px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
            >
              {gallery.viewAllLabel}
            </button>
          </div>
        </Reveal>
      </div>

      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close gallery"
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              step(-1)
            }}
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div
            className="relative aspect-[4/3] w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={photos[lightboxIndex].src}
              alt={photos[lightboxIndex].caption}
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="rounded-lg object-contain"
            />
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              step(1)
            }}
            aria-label="Next photo"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <p className="absolute bottom-6 text-center text-sm text-white/80">{photos[lightboxIndex].caption}</p>
        </div>
      )}
    </section>
  )
}
