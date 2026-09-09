// Must match the backend's ALLOWED_GALLERY_CATEGORIES exactly.
export const galleryCategoryOptions = [
  { value: 'resort', label: 'Resort' },
  { value: 'stay', label: 'Stay' },
  { value: 'trekking', label: 'Trekking' },
  { value: 'jungle-safari', label: 'Jungle Safari' },
  { value: 'camping', label: 'Camping' },
  { value: 'food', label: 'Food' },
  { value: 'nature', label: 'Nature' },
]

export const galleryFilterOptions = [{ value: 'all', label: 'All' }, ...galleryCategoryOptions]

export function formatCategoryLabel(category) {
  return galleryCategoryOptions.find((option) => option.value === category)?.label || category
}
