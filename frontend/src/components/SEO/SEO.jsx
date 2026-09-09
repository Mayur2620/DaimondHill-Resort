import { SITE_NAME, absoluteUrl } from '../../utils/seo'

// Per-route document metadata. Relies on React 19's native support for
// hoisting <title>/<meta>/<link> rendered anywhere in the tree into
// <head> (deduped automatically) — no extra dependency (e.g.
// react-helmet-async) is needed for a straightforward, page-level use case
// like this one. See index.html for the static fallback shown before/if JS
// hasn't run yet, and PART 8 of the SEO phase notes for the real limitation
// this doesn't get around: these tags are injected client-side after React
// renders, same as any other CSR metadata approach — they are not present in
// the initial HTML response the way server-rendered tags would be.
function SEO({
  title,
  description,
  path,
  ogTitle,
  ogDescription,
  ogImage,
  ogType = 'website',
  noindex = false,
}) {
  const canonical = path ? absoluteUrl(path) : ''
  const resolvedOgTitle = ogTitle || title
  const resolvedOgDescription = ogDescription || description
  const resolvedOgUrl = canonical

  return (
    <>
      {title && <title>{title}</title>}
      {description && <meta name="description" content={description} />}
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      {canonical && <link rel="canonical" href={canonical} />}

      {resolvedOgTitle && <meta property="og:title" content={resolvedOgTitle} />}
      {resolvedOgDescription && <meta property="og:description" content={resolvedOgDescription} />}
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={SITE_NAME} />
      {resolvedOgUrl && <meta property="og:url" content={resolvedOgUrl} />}
      {ogImage && <meta property="og:image" content={ogImage} />}

      <meta name="twitter:card" content="summary_large_image" />
      {resolvedOgTitle && <meta name="twitter:title" content={resolvedOgTitle} />}
      {resolvedOgDescription && <meta name="twitter:description" content={resolvedOgDescription} />}
      {ogImage && <meta name="twitter:image" content={ogImage} />}
    </>
  )
}

export default SEO
