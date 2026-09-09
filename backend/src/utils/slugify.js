// Small local slug generator — no need for an external package for this.
// "Family & Group Stay" -> "family-group-stay"
export function slugify(text) {
  return String(text ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
