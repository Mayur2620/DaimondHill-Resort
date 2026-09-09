import { ArrowRight, Leaf, Mountain, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../../context/useSiteContent'
import { heroContent } from '../../data/siteContent'
import './Hero.css'

const iconMap = {
  star: Star,
  mountain: Mountain,
  leaf: Leaf,
}

function Hero() {
  const { content } = useSiteContent()
  const [titleLine1, titleLine2] = content.heroTitle.split('\n')

  return (
    <section className="hero" id="home">
      <div className="hero__media">
        <img
          src={heroContent.image}
          alt="Misty hills of Koyana at Diamond Hill Resort"
          loading="eager"
          fetchPriority="high"
        />
        <div className="hero__scrim" />
      </div>

      <div className="hero__content container">
        <span className="eyebrow">{heroContent.eyebrow}</span>
        <h1 className="hero__heading">
          {titleLine1}
          {titleLine2 && (
            <>
              <br />
              <em>{titleLine2}</em>
            </>
          )}
        </h1>
        <p className="hero__description">{content.heroSubtitle}</p>

        <div className="hero__actions">
          <Link to={heroContent.primaryCta.path} className="btn btn-primary">
            {heroContent.primaryCta.label}
            <ArrowRight size={16} strokeWidth={1.75} />
          </Link>
          <Link to={heroContent.secondaryCta.path} className="btn btn-outline">
            {heroContent.secondaryCta.label}
          </Link>
        </div>
      </div>

      <div className="hero__highlights">
        <ul className="container">
          {heroContent.highlights.map((item) => {
            const Icon = iconMap[item.icon]
            return (
              <li key={item.label}>
                <Icon size={18} strokeWidth={1.5} className="hero__highlight-icon" />
                <span>{item.label}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default Hero
