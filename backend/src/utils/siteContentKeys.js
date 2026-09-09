// Whitelist of editable site-content keys. This is the single source of
// truth for what the CMS is allowed to store — the admin write endpoint
// rejects any key not listed here, which is what keeps this table from ever
// being used to smuggle in secrets or unrelated data.
//
// `camelKey` is the shape used on the API (both public GET and admin
// read/write) — snake_case only exists inside the database.
export const SITE_CONTENT_FIELDS = [
  { key: 'hero_title', camelKey: 'heroTitle', type: 'textarea', maxLength: 200, group: 'homepage' },
  { key: 'hero_subtitle', camelKey: 'heroSubtitle', type: 'textarea', maxLength: 400, group: 'homepage' },
  { key: 'homepage_about_heading', camelKey: 'homepageAboutHeading', type: 'text', maxLength: 150, group: 'homepage' },
  { key: 'homepage_about_text', camelKey: 'homepageAboutText', type: 'textarea', maxLength: 1500, group: 'homepage' },

  { key: 'about_heading', camelKey: 'aboutHeading', type: 'text', maxLength: 150, group: 'about' },
  { key: 'about_description', camelKey: 'aboutDescription', type: 'textarea', maxLength: 3000, group: 'about' },
  { key: 'about_image', camelKey: 'aboutImage', type: 'image', maxLength: 500, group: 'about' },
  { key: 'about_image_public_id', camelKey: 'aboutImagePublicId', type: 'text', maxLength: 255, group: 'about' },

  { key: 'contact_phone_display', camelKey: 'contactPhoneDisplay', type: 'text', maxLength: 40, group: 'contact' },
  { key: 'contact_phone_raw', camelKey: 'contactPhoneRaw', type: 'text', maxLength: 20, group: 'contact' },
  { key: 'contact_whatsapp', camelKey: 'contactWhatsapp', type: 'text', maxLength: 20, group: 'contact' },
  { key: 'contact_email', camelKey: 'contactEmail', type: 'text', maxLength: 190, group: 'contact' },
  { key: 'contact_location', camelKey: 'contactLocation', type: 'text', maxLength: 255, group: 'contact' },
  { key: 'contact_maps_url', camelKey: 'contactMapsUrl', type: 'text', maxLength: 500, group: 'contact' },

  { key: 'experiences_heading', camelKey: 'experiencesHeading', type: 'text', maxLength: 150, group: 'experiences' },
  { key: 'experiences_description', camelKey: 'experiencesDescription', type: 'textarea', maxLength: 1000, group: 'experiences' },

  { key: 'dining_heading', camelKey: 'diningHeading', type: 'textarea', maxLength: 200, group: 'dining' },
  { key: 'dining_description', camelKey: 'diningDescription', type: 'textarea', maxLength: 1000, group: 'dining' },
]

export const KEY_TO_FIELD = new Map(SITE_CONTENT_FIELDS.map((field) => [field.key, field]))
export const CAMEL_TO_FIELD = new Map(SITE_CONTENT_FIELDS.map((field) => [field.camelKey, field]))
