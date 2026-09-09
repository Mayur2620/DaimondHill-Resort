import pool from '../config/db.js'
import { SITE_CONTENT_FIELDS } from './siteContentKeys.js'

// Shared by the site-content API (backend/src/controllers/siteContentController.js)
// and anything else that needs the current public site copy — e.g. the email
// templates below, which pull the resort's live phone/WhatsApp/maps links
// instead of hardcoding them.
export async function fetchSiteContentMap() {
  const [rows] = await pool.query('SELECT content_key, content_value FROM site_content')
  const byKey = new Map(rows.map((row) => [row.content_key, row.content_value]))

  const data = {}
  for (const field of SITE_CONTENT_FIELDS) {
    data[field.camelKey] = byKey.has(field.key) ? byKey.get(field.key) : ''
  }
  return data
}

// The site_content table may not have every contact field filled in yet
// (or at all, on a fresh install) — these are the same development
// placeholders the frontend falls back to (see frontend/src/data/contact.js),
// kept here so an email never renders a broken blank phone/WhatsApp link.
const CONTACT_DEFAULTS = {
  contactPhoneDisplay: '+91 98765 43210',
  contactPhoneRaw: '919876543210',
  contactWhatsapp: '919876543210',
  contactEmail: 'info@diamondhillresort.com',
  contactLocation: 'Koyana, Maharashtra',
  contactMapsUrl: 'https://share.google/NNDM1NhTmWIz7LKe9',
}

export async function fetchContactInfoWithDefaults() {
  const content = await fetchSiteContentMap()
  const contact = {}
  for (const key of Object.keys(CONTACT_DEFAULTS)) {
    const value = typeof content[key] === 'string' ? content[key].trim() : ''
    contact[key] = value || CONTACT_DEFAULTS[key]
  }
  return contact
}
