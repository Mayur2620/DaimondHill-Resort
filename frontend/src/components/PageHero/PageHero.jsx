import './PageHero.css'

// Small shared header used by dedicated pages that need a heading + short
// supporting text above their main content (e.g. the booking page).
function PageHero({ eyebrow, heading, description }) {
  return (
    <div className="page-hero">
      <div className="container page-hero__inner">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="page-hero__heading">{heading}</h1>
        {description && <p className="page-hero__description">{description}</p>}
      </div>
    </div>
  )
}

export default PageHero
