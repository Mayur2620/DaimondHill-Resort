import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO/SEO'
import { getPackages } from '../services/packageService'
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage'
import { formatCurrencyINR } from '../utils/formatCurrency'
import './PackagesPage.css'

function formatPackagePrice(pkg) {
  if (pkg.price === null || pkg.price === undefined) return 'Contact for Price'
  return pkg.priceLabel ? `${formatCurrencyINR(pkg.price)} ${pkg.priceLabel}` : formatCurrencyINR(pkg.price)
}

function PackagesPage() {
  const [packages, setPackages] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const data = await getPackages()
        if (!cancelled) setPackages(data)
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

  return (
    <section className="packages-page">
      <SEO
        title="Resort Packages | Diamond Hill Resort Koyana"
        description="Browse curated stay packages and offers at Diamond Hill Resort, Koyana, Maharashtra."
        path="/packages"
      />
      <div className="container">
        <div className="packages-page__header">
          <span className="eyebrow">Packages &amp; Offers</span>
          <h1 className="packages-page__heading">Resort Packages</h1>
          <p className="packages-page__description">
            Curated stay packages at Diamond Hill Resort, designed around your occasion.
          </p>
        </div>

        {isLoading && (
          <div className="packages-page__grid" aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => (
              <div className="packages-page-card packages-page-card--skeleton" key={index} />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="packages-page__state">
            <p>Unable to load packages right now.</p>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        )}

        {!isLoading && !error && packages.length === 0 && (
          <div className="packages-page__state">
            <p>No packages are available at the moment. Please contact Diamond Hill Resort for offers.</p>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        )}

        {!isLoading && !error && packages.length > 0 && (
          <div className="packages-page__grid">
            {packages.map((pkg) => (
              <article className="packages-page-card" key={pkg.id}>
                <div className="packages-page-card__media">
                  {pkg.imageUrl && (
                    <img
                      src={optimizeCloudinaryUrl(pkg.imageUrl, { width: 640 })}
                      alt={`${pkg.name} at Diamond Hill Resort`}
                      loading="lazy"
                    />
                  )}
                  {pkg.isFeatured && <span className="packages-page-card__badge">Featured</span>}
                </div>
                <div className="packages-page-card__body">
                  <h2 className="packages-page-card__title">{pkg.name}</h2>
                  {pkg.shortDescription && (
                    <p className="packages-page-card__description">{pkg.shortDescription}</p>
                  )}
                  <span className="packages-page-card__price">{formatPackagePrice(pkg)}</span>
                  <div className="packages-page-card__actions">
                    <Link to={`/packages/${pkg.slug}`} className="btn btn-outline packages-page-card__link">
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default PackagesPage
