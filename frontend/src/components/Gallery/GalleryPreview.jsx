import { Link } from 'react-router-dom'
import { optimizeCloudinaryUrl } from '../../utils/cloudinaryImage'
import './GalleryPreview.css'

// A compact, non-filterable preview for the homepage — full filtering,
// masonry sizing and the lightbox live on the dedicated /gallery page.
function GalleryPreview({ images }) {
  return (
    <section className="gallery-preview">
      <div className="container">
        <div className="gallery-preview__header">
          <span className="eyebrow">The Diamond Hill Experience</span>
          <h2 className="gallery-preview__heading">Explore Diamond Hill Resort</h2>
          <p className="gallery-preview__description">
            A glimpse of stays, adventures, food and beautiful moments surrounded by Koyana&apos;s
            natural beauty.
          </p>
        </div>

        <div className="gallery-preview__grid">
          {images.map((item) => (
            <Link to="/gallery" className="gallery-preview__item" key={item.id}>
              <img
                src={optimizeCloudinaryUrl(item.imageUrl, { width: 640 })}
                alt={item.altText || item.title}
                loading="lazy"
                className="gallery-preview__image"
              />
              <span className="gallery-preview__overlay" aria-hidden="true" />
              <span className="gallery-preview__title">{item.title}</span>
            </Link>
          ))}
        </div>

        <div className="gallery-preview__footer">
          <Link to="/gallery" className="btn btn-primary">
            View Full Gallery
          </Link>
        </div>
      </div>
    </section>
  )
}

export default GalleryPreview
