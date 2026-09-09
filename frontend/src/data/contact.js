// DEVELOPMENT FALLBACK ONLY.
// The production source of truth for contact/location info is the
// site_content API (see src/context/SiteContentContext.jsx), editable at
// /admin/content. These values are only used until that API responds, or if
// it's temporarily unavailable — components should read contact info via
// useSiteContent(), not by importing `contactInfo` directly.
export const contactInfo = {
  resortName: 'Diamond Hill Resort',
  location: 'Koyana, Maharashtra',

  phoneDisplay: '+91 98765 43210',
  phoneRaw: '919876543210',

  whatsappNumber: '919876543210',
  whatsappMessage: 'Hello Diamond Hill Resort, I would like to enquire about a stay/visit.',

  email: 'info@diamondhillresort.com',

  // Placeholder map query — replace with the exact resort address/coordinates once confirmed.
  mapQuery: 'Koyana, Maharashtra, India',

  social: {
    instagram: '#',
    facebook: '#',
    maps: 'https://share.google/NNDM1NhTmWIz7LKe9',
  },
}

// ---------------------------------------------------------------------------
// Derived-link builders — used both for the fallback above and for the live
// contact fields loaded from the site_content API, so a link never has to be
// recomputed differently in two places.
// ---------------------------------------------------------------------------

export function buildWhatsappLink(whatsappNumber, message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

export function buildCallLink(phoneRaw) {
  return `tel:+${phoneRaw}`
}

export function buildEmailLink(email) {
  return `mailto:${email}`
}

export function buildMapsEmbedUrl(location) {
  return `https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`
}

export const whatsappLink = buildWhatsappLink(contactInfo.whatsappNumber, contactInfo.whatsappMessage)

export const callLink = buildCallLink(contactInfo.phoneRaw)

export const emailLink = buildEmailLink(contactInfo.email)

export const mapsEmbedUrl = buildMapsEmbedUrl(contactInfo.mapQuery)

// Verified listing share link supplied by the resort. This is intentionally a
// public Maps destination, not a Google Places Place ID or API credential.
export const directionsLink = contactInfo.social.maps

// A link that hasn't been filled in yet (still "#") shouldn't behave like a real
// external link — spread this onto an <a> so placeholder URLs don't pop a blank new tab.
export function externalLinkProps(url) {
  if (!url || url === '#') return {}
  return { target: '_blank', rel: 'noreferrer' }
}
