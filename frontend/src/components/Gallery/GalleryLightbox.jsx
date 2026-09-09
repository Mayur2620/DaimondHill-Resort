import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { galleryCategories } from '../../data/gallery'
import { optimizeCloudinaryUrl } from '../../utils/cloudinaryImage'

function GalleryLightbox({ images, currentIndex, onClose, onPrev, onNext }) {
  const closeButtonRef = useRef(null)
  const image = images[currentIndex]
  const categoryLabel =
    galleryCategories.find((category) => category.key === image.category)?.label ?? image.category

  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') onPrev()
      if (event.key === 'ArrowRight') onNext()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, onPrev, onNext])

  return (
    <div
      className="gallery-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${image.title} — ${categoryLabel}`}
      onClick={onClose}
    >
      <button
        type="button"
        ref={closeButtonRef}
        className="gallery-lightbox__close"
        aria-label="Close gallery"
        onClick={onClose}
      >
        <X size={22} strokeWidth={1.75} />
      </button>

      <button
        type="button"
        className="gallery-lightbox__nav gallery-lightbox__nav--prev"
        aria-label="Previous image"
        onClick={(event) => {
          event.stopPropagation()
          onPrev()
        }}
      >
        <ChevronLeft size={26} strokeWidth={1.75} />
      </button>

      <figure className="gallery-lightbox__content" onClick={(event) => event.stopPropagation()}>
        <img
          src={optimizeCloudinaryUrl(image.imageUrl, { width: 1600 })}
          alt={image.altText || image.title}
          className="gallery-lightbox__image"
        />
        <figcaption className="gallery-lightbox__caption">
          <span className="gallery-lightbox__title">{image.title}</span>
          <span className="gallery-lightbox__category">{categoryLabel}</span>
        </figcaption>
      </figure>

      <button
        type="button"
        className="gallery-lightbox__nav gallery-lightbox__nav--next"
        aria-label="Next image"
        onClick={(event) => {
          event.stopPropagation()
          onNext()
        }}
      >
        <ChevronRight size={26} strokeWidth={1.75} />
      </button>
    </div>
  )
}

export default GalleryLightbox
