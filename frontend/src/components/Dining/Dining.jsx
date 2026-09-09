import { ArrowRight, Coffee, Moon, UtensilsCrossed, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../../context/useSiteContent'
import { diningContent } from '../../data/dining'
import { getDining } from '../../services/diningService'
import './Dining.css'

const PREVIEW_LIMIT = 4

// The dining items table doesn't carry a category, so we pick a matching
// icon from the title itself — keeps the existing highlight-list look
// without inventing a category field the schema doesn't have.
function pickIcon(title = '') {
  const value = title.toLowerCase()
  if (value.includes('breakfast')) return Coffee
  if (value.includes('dinner')) return Moon
  if (value.includes('group')) return Users
  return UtensilsCrossed
}

function Dining({ preview = false }) {
  const { content } = useSiteContent()
  const [items, setItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const data = await getDining()
        if (!cancelled) setItems(data)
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

  const displayed = preview ? items.slice(0, PREVIEW_LIMIT) : items
  const [headingLine1, headingLine2] = content.diningHeading.split('\n')
  // Embedded on the homepage, Hero already owns the h1; on the standalone
  // /dining page this is the page's only heading.
  const HeadingTag = preview ? 'h2' : 'h1'

  return (
    <section className="dining" id="dining">
      <div className="container dining__grid">
        <div className="dining__content">
          <span className="eyebrow">Food &amp; Dining</span>
          <HeadingTag className="dining__heading">
            {headingLine1}
            {headingLine2 && (
              <>
                <br />
                {headingLine2}
              </>
            )}
          </HeadingTag>
          <p className="dining__description">{content.diningDescription}</p>

          {!isLoading && displayed.length > 0 && (
            <ul className="dining__highlights">
              {displayed.map((item) => {
                const Icon = pickIcon(item.title)
                return (
                  <li key={item.id}>
                    <Icon size={20} strokeWidth={1.5} className="dining__highlight-icon" />
                    <div>
                      <span className="dining__highlight-label">{item.title}</span>
                      {item.shortDescription && (
                        <p className="dining__highlight-description">{item.shortDescription}</p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {!isLoading && !preview && !error && items.length === 0 && (
            <p className="dining__empty">No dining information is available at the moment.</p>
          )}

          {!isLoading && !preview && error && (
            <p className="dining__empty">Unable to load dining information right now.</p>
          )}

          <Link to={diningContent.cta.path} className="btn btn-outline dining__cta">
            {diningContent.cta.label}
            <ArrowRight size={16} strokeWidth={1.75} />
          </Link>
        </div>

        <div className="dining__media">
          <div className="dining__media-frame" aria-hidden="true" />
          <img
            className="dining__image dining__image--main"
            src={diningContent.images.main.src}
            alt={diningContent.images.main.alt}
            loading="lazy"
          />
          <img
            className="dining__image dining__image--secondary"
            src={diningContent.images.secondary.src}
            alt={diningContent.images.secondary.alt}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  )
}

export default Dining
