import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarRange } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs/Breadcrumbs'
import SEO from '../components/SEO/SEO'
import { getPackageBySlug } from '../services/packageService'
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage'
import { formatCurrencyINR } from '../utils/formatCurrency'
import './PackageDetailPage.css'

function formatValidityRange(pkg) {
  if (!pkg.validFrom && !pkg.validUntil) return ''
  const formatDate = (value) => {
    if (!value) return ''
    const date = new Date(`${value}T00:00:00`)
    if (Number.isNaN(date.getTime())) return ''
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  }
  if (pkg.validFrom && pkg.validUntil) return `Available ${formatDate(pkg.validFrom)} – ${formatDate(pkg.validUntil)}`
  if (pkg.validFrom) return `Available from ${formatDate(pkg.validFrom)}`
  return `Available until ${formatDate(pkg.validUntil)}`
}

function PackageDetailPage() {
  const { slug } = useParams()
  const [pkg, setPkg] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      setNotFound(false)
      try {
        const data = await getPackageBySlug(slug)
        if (!cancelled) setPkg(data)
      } catch (err) {
        if (cancelled) return
        if (err.status === 404) {
          setNotFound(true)
        } else {
          setError(err.message)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [slug])

  if (isLoading) {
    return (
      <section className="package-detail">
        <div className="container">
          <div className="package-detail__state">
            <p>Loading package information…</p>
          </div>
        </div>
      </section>
    )
  }

  if (notFound) {
    return (
      <section className="package-detail">
        <SEO title="Package Not Found | Diamond Hill Resort Koyana" noindex path={`/packages/${slug}`} />
        <div className="container">
          <div className="package-detail__state">
            <span className="eyebrow">Package Not Found</span>
            <h1 className="package-detail__state-heading">We couldn&apos;t find that package</h1>
            <p>This package may no longer be available. Explore our other packages or contact us.</p>
            <div className="package-detail__state-actions">
              <Link to="/packages" className="btn btn-primary">
                View All Packages
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error || !pkg) {
    return (
      <section className="package-detail">
        <div className="container">
          <div className="package-detail__state">
            <p>Unable to load package information right now.</p>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const validityLabel = formatValidityRange(pkg)
  const priceLabel = pkg.price === null || pkg.price === undefined
    ? 'Contact for Price'
    : pkg.priceLabel
      ? `${formatCurrencyINR(pkg.price)} ${pkg.priceLabel}`
      : formatCurrencyINR(pkg.price)

  return (
    <section className="package-detail">
      <SEO
        title={`${pkg.name} | Diamond Hill Resort Koyana`}
        description={pkg.shortDescription || `${pkg.name} package at Diamond Hill Resort, Koyana.`}
        path={`/packages/${pkg.slug}`}
        ogImage={pkg.imageUrl ? optimizeCloudinaryUrl(pkg.imageUrl, { width: 1200 }) : undefined}
      />
      <div className="container">
        <Link to="/packages" className="package-detail__back">
          <ArrowLeft size={16} strokeWidth={1.75} />
          Back to All Packages
        </Link>

        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Packages', path: '/packages' },
            { name: pkg.name, path: `/packages/${pkg.slug}` },
          ]}
        />

        <div className="package-detail__grid">
          <div className="package-detail__media">
            {pkg.imageUrl && (
              <img src={optimizeCloudinaryUrl(pkg.imageUrl, { width: 1200 })} alt={`${pkg.name} at Diamond Hill Resort`} />
            )}
          </div>

          <div className="package-detail__content">
            {pkg.isFeatured && <span className="eyebrow">Featured Package</span>}
            <h1 className="package-detail__heading">{pkg.name}</h1>

            {validityLabel && (
              <span className="package-detail__validity">
                <CalendarRange size={16} strokeWidth={1.5} />
                {validityLabel}
              </span>
            )}

            {pkg.shortDescription && (
              <p className="package-detail__short-description">{pkg.shortDescription}</p>
            )}

            {pkg.description && <p className="package-detail__description">{pkg.description}</p>}

            <span className="package-detail__price">{priceLabel}</span>

            <div className="package-detail__actions">
              <Link to="/booking" className="btn btn-primary">
                Request This Package
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Enquire
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PackageDetailPage
