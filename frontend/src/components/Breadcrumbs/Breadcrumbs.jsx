import { Link } from 'react-router-dom'
import StructuredData from '../SEO/StructuredData'
import { buildBreadcrumbSchema } from '../../utils/seo'
import './Breadcrumbs.css'

// Visual + JSON-LD breadcrumb trail. `items` is the full trail including the
// current page, e.g. [{ name: 'Home', path: '/' }, { name: 'Stay', path: '/stay' },
// { name: stay.name, path: `/stay/${stay.slug}` }] — the last entry renders as
// plain text (current page), not a link.
function Breadcrumbs({ items }) {
  return (
    <>
      <StructuredData data={buildBreadcrumbSchema(items)} />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          {items.map((item, index) => {
            const isLast = index === items.length - 1
            return (
              <li key={item.path}>
                {isLast ? (
                  <span aria-current="page">{item.name}</span>
                ) : (
                  <Link to={item.path}>{item.name}</Link>
                )}
                {!isLast && (
                  <span className="breadcrumbs__separator" aria-hidden="true">
                    /
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}

export default Breadcrumbs
