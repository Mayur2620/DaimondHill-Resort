'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { Expand, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { gallery } from '@/lib/content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Gallery() {
  const [activeFilter, setActiveFilter] = useState(gallery.filters[0])
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const photos = gallery.photos
  const showAll = activeFilter === gallery.filters[0]
  const visible = photos.filter((p) => showAll || p.tags.includes(activeFilter))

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

  const isOpen = lightboxIndex !== null
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? i : (i + 1) % photos.length))
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, photos.length])

  return (
    <section id="gallery" className="section-pad overflow-hidden bg-cream-soft py-16 md:py-24">
      <div className="mx-auto max-w-content">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow={gallery.eyebrow} plain={gallery.headingPlain} italic={gallery.headingItalic} description={gallery.description} />

          <Reveal delay={0.1} from="right">
            <div className="flex flex-wrap gap-2">
              {gallery.filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActiveFilter(f)}
                  aria-pressed={activeFilter === f}
                  className={`rounded-full border px-4 py-2 text-sm transition duration-300 ${
                    activeFilter === f ? 'border-forest-deep bg-forest-deep text-gold-soft' : 'border-line text-muted hover:border-gold hover:text-forest'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-flow-dense grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
          <AnimatePresence mode="popLayout">
          {visible.map((photo, i) => (
            <motion.div
              key={photo.src}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: (i % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className={showAll && i === 1 ? 'col-span-2 row-span-2' : ''}
            >
              <button
                type="button"
                onClick={() => openLightbox(photos.indexOf(photo))}
                className="group relative block aspect-square w-full overflow-hidden rounded-2xl bg-forest-soft"
              >
                <Image
                  src={photo.src}
                  alt={photo.caption}
                  fill
                  sizes={showAll && i === 1 ? '(min-width: 640px) 50vw, 100vw' : '(min-width: 640px) 25vw, 50vw'}
                  className="object-cover transition duration-1000 ease-out group-hover:rotate-1 group-hover:scale-[1.12]"
                />
                <span className="absolute inset-2 rounded-xl border border-gold opacity-0 transition duration-500 group-hover:opacity-100" />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-night/85 to-transparent p-4 pt-10 text-left text-xs text-white transition duration-500 group-hover:pb-6 group-hover:text-gold-soft">
                  {photo.caption}
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </button>
            </motion.div>
          ))}
          </AnimatePresence>
        </div>

        <Reveal delay={0.2}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-xs italic text-muted">{gallery.footnote}</p>
            <button
              type="button"
              onClick={() => openLightbox(0)}
              className="btn-line border-forest text-forest hover:bg-forest-deep hover:text-gold-soft"
            >
              {gallery.viewAllLabel}
            </button>
          </div>
        </Reveal>
      </div>

      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-night/95 p-4"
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
