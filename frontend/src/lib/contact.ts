// Real resort contact details, as shown on the live site design.
export const contactInfo = {
  resortName: 'Diamond Hill Resort',
  location: 'Kondhavale, Maharashtra',

  phoneDisplay: '+91 73509 21026',
  phoneRaw: '917350921026',

  whatsappNumber: '917350921026',
  whatsappMessage: 'Hello Diamond Hill Resort, I would like to enquire about a stay/visit.',

  address: {
    line1: 'Govare Helwak Road, Kondhavale',
    line2: 'Maharashtra 415207, India',
  },

  // Placeholder map query — replace with the exact resort coordinates once confirmed.
  mapQuery: 'Diamond Hill Resort, Govare Helwak Road, Kondhavale, Maharashtra 415207',

  social: {
    instagram: '#',
    facebook: '#',
    maps: 'https://share.google/NNDM1NhTmWIz7LKe9',
  },
}

export function buildWhatsappLink(whatsappNumber: string, message: string) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

export function buildCallLink(phoneRaw: string) {
  return `tel:+${phoneRaw}`
}

export function buildMapsEmbedUrl(location: string) {
  return `https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`
}

export const whatsappLink = buildWhatsappLink(contactInfo.whatsappNumber, contactInfo.whatsappMessage)
export const callLink = buildCallLink(contactInfo.phoneRaw)
export const mapsEmbedUrl = buildMapsEmbedUrl(contactInfo.mapQuery)
export function buildMapsSearchUrl(place: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
}

export const directionsLink = contactInfo.social.maps

export function externalLinkProps(url?: string) {
  if (!url || url === '#') return {}
  return { target: '_blank' as const, rel: 'noreferrer' as const }
}

// All booking/enquiry CTAs redirect straight to WhatsApp with a contextual,
// pre-filled message — there is no in-house booking/enquiry system to keep
// up to date, and the resort team already handles stays over WhatsApp/call.
export type WhatsappCta = { href: string; isExternal: true }

export function whatsappCta(message: string): WhatsappCta {
  return { href: buildWhatsappLink(contactInfo.whatsappNumber, message), isExternal: true }
}
