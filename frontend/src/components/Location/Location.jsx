import { MapPin, MessageCircle, Phone } from 'lucide-react'
import { useSiteContent } from '../../context/useSiteContent'
import './Location.css'

function Location() {
  const { contactInfo, callLink, directionsLink, mapsEmbedUrl, whatsappLink } = useSiteContent()

  return (
    <section className="location" id="location">
      <div className="container">
        <div className="location__header">
          <span className="eyebrow">Location</span>
          <h2 className="location__heading">Find Us in Koyana</h2>
          <p className="location__description">
            Surrounded by the natural beauty of Koyana, Diamond Hill Resort is the perfect base
            for a peaceful getaway and outdoor experiences.
          </p>
        </div>

        <div className="location__grid">
          <div className="location__map">
            <iframe
              src={mapsEmbedUrl}
              title="Diamond Hill Resort location map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div className="location__info">
            <h3 className="location__info-title">{contactInfo.resortName}</h3>
            <p className="location__info-location">{contactInfo.location}</p>
            <p className="location__info-text">
              Located in the scenic Koyana region of Maharashtra.
            </p>

            <div className="location__actions">
              <a
                href={directionsLink}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                <MapPin size={16} strokeWidth={1.75} />
                Get Directions
              </a>
              <a href={callLink} className="btn btn-outline">
                <Phone size={16} strokeWidth={1.75} />
                Call Resort
              </a>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
              >
                <MessageCircle size={16} strokeWidth={1.75} />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Location
