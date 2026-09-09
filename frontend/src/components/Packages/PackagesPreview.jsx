import { Link } from 'react-router-dom'
import { optimizeCloudinaryUrl } from '../../utils/cloudinaryImage'
import { formatCurrencyINR } from '../../utils/formatCurrency'
import './PackagesPreview.css'

function formatPackagePrice(pkg) {
  if (pkg.price === null || pkg.price === undefined) return 'Contact for Price'
  return pkg.priceLabel ? `${formatCurrencyINR(pkg.price)} ${pkg.priceLabel}` : formatCurrencyINR(pkg.price)
}

// A compact homepage preview of up to a few featured/active packages. The
// caller (Home.jsx) is responsible for not rendering this at all when there
// are no active packages — this component always assumes a non-empty list.
function PackagesPreview({ packages }) {
  return (
    <section className="packages-preview">
      <div className="container">
        <div className="packages-preview__header">
          <span className="eyebrow">Packages &amp; Offers</span>
          <h2 className="packages-preview__heading">Packages &amp; Offers</h2>
          <p className="packages-preview__description">
            Curated stay packages at Diamond Hill Resort, designed around your occasion.
          </p>
        </div>

        <div className="packages-preview__grid">
          {packages.map((pkg) => (
            <article className="packages-preview-card" key={pkg.id}>
              <div className="packages-preview-card__media">
                {pkg.imageUrl && (
                  <img
                    src={optimizeCloudinaryUrl(pkg.imageUrl, { width: 480 })}
                    alt={`${pkg.name} at Diamond Hill Resort`}
                    loading="lazy"
                  />
                )}
              </div>
              <div className="packages-preview-card__body">
                <h3 className="packages-preview-card__title">{pkg.name}</h3>
                {pkg.shortDescription && (
                  <p className="packages-preview-card__description">{pkg.shortDescription}</p>
                )}
                <span className="packages-preview-card__price">{formatPackagePrice(pkg)}</span>
                <Link to={`/packages/${pkg.slug}`} className="btn btn-outline packages-preview-card__link">
                  View Details
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="packages-preview__footer">
          <Link to="/packages" className="btn btn-primary">
            View All Packages
          </Link>
        </div>
      </div>
    </section>
  )
}

export default PackagesPreview
