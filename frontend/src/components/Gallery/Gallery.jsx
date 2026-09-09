import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { galleryCategories } from '../../data/gallery'
import { getGalleryImages } from '../../services/galleryService'
import { optimizeCloudinaryUrl } from '../../utils/cloudinaryImage'
import GalleryLightbox from './GalleryLightbox'
import './Gallery.css'

// The database doesn't store a layout "size" — this repeating pattern gives
// the grid the same editorial/masonry variety as before, purely visually.
const SIZE_PATTERN = ['wide', 'normal', 'tall', 'normal', 'large', 'normal', 'normal', 'tall', 'wide', 'normal']

function Gallery() {
  const [images, setImages] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [lightboxIndex, setLightboxIndex] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const data = await getGalleryImages()
        if (!cancelled) setImages(data)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const sizedImages = useMemo(
    () => images.map((item, index) => ({ ...item, size: SIZE_PATTERN[index % SIZE_PATTERN.length] })),
    [images],
  )

  const filteredImages = useMemo(() => {
    if (activeCategory === 'all') return sizedImages
    return sizedImages.filter((item) => item.category === activeCategory)
  }, [sizedImages, activeCategory])

  useEffect(() => {
    document.body.style.overflow = lightboxIndex !== null ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [lightboxIndex])

  const handleCategoryChange = (categoryKey) => {
    setActiveCategory(categoryKey)
    setLightboxIndex(null)
  }

  const handleClose = useCallback(() => {
    setLightboxIndex(null)
  }, [])

  const handlePrev = useCallback(() => {
    setLightboxIndex((index) => (index === 0 ? filteredImages.length - 1 : index - 1))
  }, [filteredImages.length])

  const handleNext = useCallback(() => {
    setLightboxIndex((index) => (index === filteredImages.length - 1 ? 0 : index + 1))
  }, [filteredImages.length])

  return (
    <section className="gallery" id="gallery">
      <div className="container">
        <div className="gallery__header">
          <span className="eyebrow">The Diamond Hill Experience</span>
          <h1 className="gallery__heading">Explore Diamond Hill Resort</h1>
          <p className="gallery__description">
            A glimpse of stays, adventures, food and beautiful moments surrounded by Koyana&apos;s
            natural beauty.
          </p>
        </div>

        <div className="gallery__filters" role="group" aria-label="Filter gallery by category">
          {galleryCategories.map((category) => (
            <button
              key={category.key}
              type="button"
              className={`gallery__filter ${
                activeCategory === category.key ? 'gallery__filter--active' : ''
              }`}
              aria-pressed={activeCategory === category.key}
              onClick={() => handleCategoryChange(category.key)}
            >
              {category.label}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="gallery__grid" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <div
                key={index}
                className={`gallery-item gallery-item--${SIZE_PATTERN[index % SIZE_PATTERN.length]} gallery-item--skeleton`}
              />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="gallery__state">
            <p>Unable to load the gallery right now.</p>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        )}

        {!isLoading && !error && filteredImages.length === 0 && (
          <div className="gallery__state">
            <p>No photos are available in this category yet.</p>
          </div>
        )}

        {!isLoading && !error && filteredImages.length > 0 && (
          <div className="gallery__grid">
            {filteredImages.map((item, index) => (
              <button
                type="button"
                key={item.id}
                className={`gallery-item gallery-item--${item.size}`}
                onClick={() => setLightboxIndex(index)}
                aria-label={`View photo: ${item.title}`}
              >
                <img
                  src={optimizeCloudinaryUrl(item.imageUrl, { width: 640 })}
                  alt={item.altText || item.title}
                  loading="lazy"
                  className="gallery-item__image"
                />
                <span className="gallery-item__overlay" aria-hidden="true" />
                <span className="gallery-item__caption">
                  <span className="gallery-item__title">{item.title}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxIndex !== null && (
        <GalleryLightbox
          images={filteredImages}
          currentIndex={lightboxIndex}
          onClose={handleClose}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}
    </section>
  )
}

export default Gallery
