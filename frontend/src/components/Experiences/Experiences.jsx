import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../../context/useSiteContent'
import { getExperiences } from '../../services/experienceService'
import { optimizeCloudinaryUrl } from '../../utils/cloudinaryImage'
import './Experiences.css'

const PREVIEW_LIMIT = 3

function ExperiencesSkeleton({ count }) {
  return (
    <div className="experiences__grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="experience-card experience-card--skeleton" key={index} />
      ))}
    </div>
  )
}

// `preview` renders a compact homepage version (max 3 items, featured-first
// — already how the API orders them — with an "Explore All" CTA and no
// loading/error/empty chrome). The default renders the full /experiences
// page with proper loading/error/empty states.
function Experiences({ preview = false }) {
  const { content } = useSiteContent()
  const [experiences, setExperiences] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const data = await getExperiences()
        if (!cancelled) setExperiences(data)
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

  // The homepage preview stays hidden rather than showing an empty/error
  // section — the full /experiences page is where those states matter.
  if (preview && !isLoading && (error || experiences.length === 0)) return null

  const displayed = preview ? experiences.slice(0, PREVIEW_LIMIT) : experiences
  // Embedded on the homepage, Hero already owns the h1; on the standalone
  // /experiences page this is the page's only heading.
  const HeadingTag = preview ? 'h2' : 'h1'

  return (
    <section className="experiences" id="experiences">
      <div className="container">
        <div className="experiences__header">
          <span className="eyebrow">Resort Experiences</span>
          <HeadingTag className="experiences__heading">{content.experiencesHeading}</HeadingTag>
          {!preview && content.experiencesDescription && (
            <p className="experiences__description">{content.experiencesDescription}</p>
          )}
        </div>

        {isLoading && <ExperiencesSkeleton count={preview ? PREVIEW_LIMIT : 6} />}

        {!isLoading && !preview && error && (
          <div className="experiences__state">
            <p>Unable to load experiences right now.</p>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        )}

        {!isLoading && !preview && !error && experiences.length === 0 && (
          <div className="experiences__state">
            <p>No experiences are available at the moment.</p>
          </div>
        )}

        {!isLoading && displayed.length > 0 && (
          <div className="experiences__grid">
            {displayed.map((item) => (
              <article className="experience-card" key={item.id}>
                <div className="experience-card__media">
                  {item.imageUrl && (
                    <img src={optimizeCloudinaryUrl(item.imageUrl, { width: 480 })} alt={item.title} loading="lazy" />
                  )}
                  {item.isFeatured && <span className="experience-card__tag">Featured</span>}
                </div>
                <div className="experience-card__body">
                  <h3 className="experience-card__title">{item.title}</h3>
                  {item.shortDescription && (
                    <p className="experience-card__description">{item.shortDescription}</p>
                  )}
                  <Link to="/contact" className="experience-card__link">
                    Explore
                    <ArrowRight size={15} strokeWidth={1.75} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {preview && experiences.length > 0 && (
          <div className="experiences__footer">
            <Link to="/experiences" className="btn btn-primary">
              Explore All Experiences
              <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

export default Experiences
