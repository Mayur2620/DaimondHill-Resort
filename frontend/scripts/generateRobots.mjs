import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { getSiteUrl, loadDotEnv, PUBLIC_DIR } from './loadEnv.mjs'

loadDotEnv()

const siteUrl = getSiteUrl()

// Always allow the public site and only ever disallow /admin — never risk
// disallowing the whole site (e.g. an accidental bare "Disallow: /"), and
// never hardcode a localhost URL into a file that ships to production.
const lines = ['User-agent: *', 'Allow: /', '', 'Disallow: /admin', '']

if (siteUrl) {
  lines.push(`Sitemap: ${siteUrl}/sitemap.xml`)
} else {
  console.warn(
    '[generateRobots] VITE_SITE_URL is not set — writing robots.txt without a Sitemap directive. ' +
      'Set VITE_SITE_URL in the production build environment to include it.',
  )
}

writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), `${lines.join('\n')}\n`)
console.log(`✔ Generated ${path.join(PUBLIC_DIR, 'robots.txt')}`)
