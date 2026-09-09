import { MessageCircle, Phone, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../../context/useSiteContent'
import './MobileActions.css'

function MobileActions() {
  const { callLink, whatsappLink } = useSiteContent()

  return (
    <nav className="mobile-actions" aria-label="Quick contact actions">
      <a href={callLink} className="mobile-actions__item">
        <Phone size={20} strokeWidth={1.5} />
        <span>Call</span>
      </a>
      <a
        href={whatsappLink}
        target="_blank"
        rel="noreferrer"
        className="mobile-actions__item"
      >
        <MessageCircle size={20} strokeWidth={1.5} />
        <span>WhatsApp</span>
      </a>
      <Link to="/contact" className="mobile-actions__item">
        <Send size={20} strokeWidth={1.5} />
        <span>Enquire</span>
      </Link>
    </nav>
  )
}

export default MobileActions
