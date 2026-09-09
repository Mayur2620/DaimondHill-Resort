import { ArrowRight, BedDouble, MapPin, Trees, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../../context/useSiteContent'
import { aboutContent } from '../../data/siteContent'
import './About.css'

const iconMap = {
  mapPin: MapPin,
  bedDouble: BedDouble,
  trees: Trees,
  users: Users,
}

// `variant="home"` renders the homepage-specific about blurb (its own
// heading/text, editable separately at /admin/content) while the default
// renders the full /about page content — both share this exact layout.
function About({ variant = 'page' }) {
  const { content } = useSiteContent()
  const heading = variant === 'home' ? content.homepageAboutHeading : content.aboutHeading
  const description = variant === 'home' ? content.homepageAboutText : content.aboutDescription
  // On the standalone /about page this is the page's only heading, so it
  // must be an h1; embedded on the homepage, Hero already owns the h1.
  const HeadingTag = variant === 'home' ? 'h2' : 'h1'

  return (
    <section className="about" id="about">
      <div className="container about__grid">
        <div className="about__content">
          <span className="eyebrow">{aboutContent.eyebrow}</span>
          <HeadingTag className="about__heading">{heading}</HeadingTag>
          <p className="about__description">{description}</p>

          <ul className="about__highlights">
            {aboutContent.highlights.map((item) => {
              const Icon = iconMap[item.icon]
              return (
                <li key={item.label}>
                  <Icon size={20} strokeWidth={1.5} className="about__highlight-icon" />
                  <span>{item.label}</span>
                </li>
              )
            })}
          </ul>

          <Link to={aboutContent.cta.path} className="btn btn-outline about__cta">
            {aboutContent.cta.label}
            <ArrowRight size={16} strokeWidth={1.75} />
          </Link>
        </div>

        <div className="about__media">
          <div className="about__media-frame" aria-hidden="true" />
          <img
            className="about__image about__image--main"
            src={content.aboutImage}
            alt={aboutContent.images.main.alt}
            loading="lazy"
          />
          <img
            className="about__image about__image--secondary"
            src={aboutContent.images.secondary.src}
            alt={aboutContent.images.secondary.alt}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  )
}

export default About
