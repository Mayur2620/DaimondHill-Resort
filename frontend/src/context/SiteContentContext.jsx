import { useEffect, useMemo, useState } from 'react'
import {
  buildCallLink,
  buildEmailLink,
  buildMapsEmbedUrl,
  buildWhatsappLink,
  contactInfo as defaultContactInfo,
} from '../data/contact'
import { aboutContent as defaultAbout, heroContent } from '../data/siteContent'
import { diningContent as defaultDining } from '../data/dining'
import { getSiteContent } from '../services/siteContentService'
import { SiteContentContext } from './useSiteContent'

// Safe static fallbacks — shown immediately (before the API responds) and
// kept whenever the API value for a given field is empty/unavailable, so the
// site never shows blank copy. The API (site_content table, edited at
// /admin/content) is the production source of truth once loaded.
const DEFAULT_CONTENT = {
  heroTitle: `${heroContent.headingLine1}\n${heroContent.headingLine2}`,
  heroSubtitle: heroContent.description,

  homepageAboutHeading: defaultAbout.heading,
  homepageAboutText: defaultAbout.description,

  aboutHeading: defaultAbout.heading,
  aboutDescription: defaultAbout.description,
  aboutImage: defaultAbout.images.main.src,
  aboutImagePublicId: '',

  contactPhoneDisplay: defaultContactInfo.phoneDisplay,
  contactPhoneRaw: defaultContactInfo.phoneRaw,
  contactWhatsapp: defaultContactInfo.whatsappNumber,
  contactEmail: defaultContactInfo.email,
  contactLocation: defaultContactInfo.location,
  contactMapsUrl: defaultContactInfo.social.maps,

  experiencesHeading: 'Resort Experiences & Activities',
  experiencesDescription: '',

  diningHeading: `${defaultDining.headingLine1}\n${defaultDining.headingLine2}`,
  diningDescription: defaultDining.description,
}

function mergeWithDefaults(apiContent) {
  const merged = { ...DEFAULT_CONTENT }
  if (!apiContent) return merged
  for (const key of Object.keys(DEFAULT_CONTENT)) {
    const value = apiContent[key]
    if (typeof value === 'string' && value.trim() !== '') {
      merged[key] = value
    }
  }
  return merged
}

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_CONTENT)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const data = await getSiteContent()
        if (!cancelled) setContent(mergeWithDefaults(data))
      } catch (err) {
        // Keep showing the safe static fallback already in state — never
        // silently swap in stale content while pretending it's live.
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(() => {
    const contactInfo = {
      resortName: defaultContactInfo.resortName,
      location: content.contactLocation,
      phoneDisplay: content.contactPhoneDisplay,
      phoneRaw: content.contactPhoneRaw,
      whatsappNumber: content.contactWhatsapp,
      whatsappMessage: defaultContactInfo.whatsappMessage,
      email: content.contactEmail,
      social: { ...defaultContactInfo.social, maps: content.contactMapsUrl },
    }

    return {
      content,
      isLoading,
      error,
      contactInfo,
      callLink: buildCallLink(content.contactPhoneRaw),
      whatsappLink: buildWhatsappLink(content.contactWhatsapp, defaultContactInfo.whatsappMessage),
      emailLink: buildEmailLink(content.contactEmail),
      mapsEmbedUrl: buildMapsEmbedUrl(content.contactLocation),
      directionsLink: content.contactMapsUrl,
    }
  }, [content, isLoading, error])

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}
