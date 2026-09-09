// Category filter config for the Gallery section. Actual gallery images come
// from the database via src/services/galleryService.js — there is no static
// fallback list here, so the database is always the single source of truth.
export const galleryCategories = [
  { key: 'all', label: 'All' },
  { key: 'resort', label: 'Resort' },
  { key: 'stay', label: 'Stay' },
  { key: 'trekking', label: 'Trekking' },
  { key: 'jungle-safari', label: 'Jungle Safari' },
  { key: 'camping', label: 'Camping' },
  { key: 'food', label: 'Food' },
  { key: 'nature', label: 'Nature' },
]
