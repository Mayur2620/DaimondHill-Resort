// Production site origin (no trailing slash), e.g. "https://diamondhillresort.com".
// Left undefined in local development — callers must treat that as "omit any
// absolute URL" rather than guessing at a domain (see SEO.jsx).
const RAW_SITE_URL = import.meta.env.VITE_SITE_URL?.trim()
export const SITE_URL = RAW_SITE_URL ? RAW_SITE_URL.replace(/\/+$/, '') : ''

export const SITE_NAME = 'Diamond Hill Resort'

// Builds an absolute URL from a root-relative path (e.g. "/stay/valley-view-room")
// for canonical links and OG/Twitter URLs. Returns '' when VITE_SITE_URL isn't
// configured — callers must skip rendering the tag entirely in that case
// rather than emit a canonical pointing at the wrong (or no) domain.
export function absoluteUrl(pathname = '/') {
  if (!SITE_URL) return ''
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  return `${SITE_URL}${normalizedPath}`
}

// Deliberately omits address, geo coordinates, priceRange, star rating, and
// aggregateRating — none of these are confirmed real data (see the SEO
// phase's PART 11/PART 12 constraints). Only include a sameAs link when it's
// a real configured URL, never the "#" placeholder some social links still
// use — an unconfigured link would be actively wrong structured data, not
// merely incomplete.
export function buildLodgingBusinessSchema({ contactInfo, imageUrl } = {}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: SITE_NAME,
  }

  if (SITE_URL) schema.url = SITE_URL
  if (imageUrl) schema.image = imageUrl
  if (contactInfo?.phoneRaw) schema.telephone = `+${contactInfo.phoneRaw}`
  if (contactInfo?.email) schema.email = contactInfo.email

  const sameAs = [contactInfo?.social?.maps, contactInfo?.social?.instagram, contactInfo?.social?.facebook].filter(
    (url) => url && url !== '#',
  )
  if (sameAs.length > 0) schema.sameAs = sameAs

  return schema
}

// BreadcrumbList JSON-LD for a trail of { name, path } entries, e.g.
// [{ name: 'Home', path: '/' }, { name: 'Stay', path: '/stay' }, { name: stay.name, path: `/stay/${stay.slug}` }].
// Returns null when VITE_SITE_URL isn't configured — BreadcrumbList items
// require absolute item URLs, and guessing a domain would be worse than
// omitting the schema entirely.
export function buildBreadcrumbSchema(items) {
  if (!SITE_URL || !items || items.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}
