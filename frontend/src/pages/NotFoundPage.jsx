import { Link } from 'react-router-dom'
import SEO from '../components/SEO/SEO'
import './NotFoundPage.css'

function NotFoundPage() {
  return (
    <section className="not-found">
      <SEO title="Page Not Found | Diamond Hill Resort Koyana" noindex />
      <div className="container not-found__inner">
        <span className="eyebrow">404</span>
        <h1 className="not-found__heading">Page Not Found</h1>
        <p className="not-found__description">
          The page you&apos;re looking for doesn&apos;t exist or may have moved. Explore Diamond Hill
          Resort or get in touch with us directly.
        </p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn-primary">
            Go to Home
          </Link>
          <Link to="/contact" className="btn btn-outline">
            Contact Resort
          </Link>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPage
