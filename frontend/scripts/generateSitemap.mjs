import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { getApiUrl, getSiteUrl, loadDotEnv, PUBLIC_DIR } from './loadEnv.mjs'

loadDotEnv()

const STATIC_ROUTES = [
  '/',
  '/about',
  '/stay',
  '/packages',
  '/experiences',
  '/dining',
  '/gallery',
  '/reviews',
  '/contact',
  '/booking',
]

async function fetchJson(url, timeoutMs = 8000) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } finally {
    clearTimeout(timeout)
  }
}

// Best-effort: only ever adds ACTIVE, currently-public records (the public
// list endpoints already exclude inactive stays/packages — see
// stayController.js / packageController.js). Never blocks or fails the
// build — any fetch problem just falls back to the static route list.
async function fetchDynamicRoutes() {
  const apiUrl = getApiUrl()
  if (!apiUrl) {
    console.warn('[generateSitemap] VITE_API_URL is not set — sitemap will only include static routes.')
    return []
  }

  const routes = []

  try {
    const stays = await fetchJson(`${apiUrl}/stays`)
    for (const stay of stays.data || []) {
      if (stay.slug) routes.push(`/stay/${stay.slug}`)
    }
  } catch (error) {
    console.warn(`[generateSitemap] Could not fetch stays (${error.message}) — omitting dynamic /stay/:slug URLs.`)
  }

  try {
    const packages = await fetchJson(`${apiUrl}/packages`)
    for (const pkg of packages.data || []) {
      if (pkg.slug) routes.push(`/packages/${pkg.slug}`)
    }
  } catch (error) {
    console.warn(`[generateSitemap] Could not fetch packages (${error.message}) — omitting dynamic /packages/:slug URLs.`)
  }

  return routes
}

async function main() {
  const siteUrl = getSiteUrl()
  if (!siteUrl) {
    console.warn(
      '[generateSitemap] VITE_SITE_URL is not set — skipping sitemap.xml generation ' +
        '(every entry needs an absolute URL; a guessed/localhost domain must never ship to production). ' +
        'Set VITE_SITE_URL in the production build environment and re-run `npm run generate:sitemap`.',
    )
    return
  }

  const dynamicRoutes = await fetchDynamicRoutes()
  const allRoutes = [...STATIC_ROUTES, ...dynamicRoutes]

  const urlEntries = allRoutes
    .map((route) => `  <url>\n    <loc>${siteUrl}${route}</loc>\n  </url>`)
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`

  writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), xml)
  console.log(
    `✔ Generated ${path.join(PUBLIC_DIR, 'sitemap.xml')} with ${allRoutes.length} URL(s) ` +
      `(${STATIC_ROUTES.length} static, ${dynamicRoutes.length} dynamic).`,
  )
}

await main()
