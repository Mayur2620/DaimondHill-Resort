import { contactInfo } from '@/lib/contact'

export default function StructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Resort',
    name: contactInfo.resortName,
    telephone: `+${contactInfo.phoneRaw}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contactInfo.address.line1,
      addressLocality: 'Kondhavale',
      addressRegion: 'Maharashtra',
      postalCode: '415207',
      addressCountry: 'IN',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      bestRating: '5',
      reviewCount: '1',
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}
