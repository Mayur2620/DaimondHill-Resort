import { Mail, MapPin, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../../context/useSiteContent'
import { externalLinkProps } from '../../data/contact'
import { getExperiences } from '../../services/experienceService'
import './Footer.css'

const FOOTER_EXPERIENCE_LIMIT = 6

// lucide-react no longer ships brand/logo icons — small inline outlines matching its stroke style.
function InstagramIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  )
}

function FacebookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true" {...props}>
      <path
        d="M15 8.5h-2a1 1 0 0 0-1 1V12h3l-.4 3H12v7h-3v-7H7v-3h2V9.2C9 6.9 10.4 5.5 12.6 5.5H15v3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const quickLinks = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Experiences', path: '/experiences' },
  { label: 'Stay', path: '/stay' },
  { label: 'Dining', path: '/dining' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Reviews', path: '/reviews' },
  { label: 'Contact', path: '/contact' },
]

function Footer() {
  const { contactInfo, callLink, emailLink } = useSiteContent()
  const [experiences, setExperiences] = useState([])
  const currentYear = new Date().getFullYear()

  useEffect(() => {
    let cancelled = false
    getExperiences()
      .then((data) => {
        if (!cancelled) setExperiences(data.slice(0, FOOTER_EXPERIENCE_LIMIT))
      })
      .catch(() => {
        // The footer link list fails quietly — the full /experiences page shows the real error state.
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <span className="footer__logo">{contactInfo.resortName}</span>
          <p className="footer__tagline">
            A peaceful nature getaway in Koyana for stays, adventures, food and memorable
            experiences.
          </p>
          <div className="footer__social">
            <a
              href={contactInfo.social.instagram}
              className="footer__social-link"
              aria-label="Diamond Hill Resort on Instagram"
              {...externalLinkProps(contactInfo.social.instagram)}
            >
              <InstagramIcon />
            </a>
            <a
              href={contactInfo.social.facebook}
              className="footer__social-link"
              aria-label="Diamond Hill Resort on Facebook"
              {...externalLinkProps(contactInfo.social.facebook)}
            >
              <FacebookIcon />
            </a>
            <a
              href={contactInfo.social.maps}
              className="footer__social-link"
              aria-label="Diamond Hill Resort on Google Maps"
              {...externalLinkProps(contactInfo.social.maps)}
            >
              <MapPin size={18} strokeWidth={1.5} />
            </a>
          </div>
        </div>

        <div className="footer__column">
          <h3 className="footer__heading">Quick Links</h3>
          <ul>
            {quickLinks.map((link) => (
              <li key={link.label}>
                <Link to={link.path}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__column">
          <h3 className="footer__heading">Experiences</h3>
          <ul>
            {experiences.map((item) => (
              <li key={item.id}>
                <Link to="/experiences">{item.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__column">
          <h3 className="footer__heading">Contact</h3>
          <ul className="footer__contact">
            <li>
              <a href={callLink}>
                <Phone size={15} strokeWidth={1.5} />
                {contactInfo.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={emailLink}>
                <Mail size={15} strokeWidth={1.5} />
                {contactInfo.email}
              </a>
            </li>
            <li>
              <Link to="/contact">
                <MapPin size={15} strokeWidth={1.5} />
                {contactInfo.location}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>
            &copy; {currentYear} {contactInfo.resortName}. All rights reserved.
          </p>
          <div className="footer__legal">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
