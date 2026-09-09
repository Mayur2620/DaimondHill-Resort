import { useEffect, useState } from 'react'
import { Menu, Phone, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import navLinks from '../../data/navLinks'
import { useSiteContent } from '../../context/useSiteContent'
import './Navbar.css'

function Navbar() {
  const { callLink, contactInfo } = useSiteContent()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  return (
    <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        <Link to="/" className="navbar__logo">
          <span className="navbar__logo-mark">DH</span>
          <span className="navbar__logo-text">
            <span className="navbar__logo-title">Diamond Hill</span>
            <span className="navbar__logo-subtitle">Resort</span>
          </span>
        </Link>

        <nav className="navbar__links" aria-label="Primary">
          <ul>
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link to={link.path}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar__actions">
          <a href={callLink} className="navbar__phone">
            <Phone size={15} strokeWidth={1.75} />
            <span>{contactInfo.phoneDisplay}</span>
          </a>
          <Link to="/booking" className="btn btn-primary navbar__cta">
            Book Now
          </Link>
          <button
            type="button"
            className="navbar__toggle"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <div className={`navbar__mobile ${isMenuOpen ? 'navbar__mobile--open' : ''}`}>
        <ul>
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link to={link.path} onClick={() => setIsMenuOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to="/booking"
          className="btn btn-primary navbar__mobile-cta"
          onClick={() => setIsMenuOpen(false)}
        >
          Book Now
        </Link>
      </div>
    </header>
  )
}

export default Navbar
