// DEVELOPMENT FALLBACK ONLY — headingLine1/headingLine2/description here only
// seed the default `diningHeading`/`diningDescription` in SiteContentContext
// until the site_content API has real values (editable at /admin/content).
// The individual dining items (Breakfast, Lunch, Dinner, Group Dining, etc.)
// come from GET /api/dining, not from this file.
export const diningContent = {
  headingLine1: 'Good Food.',
  headingLine2: 'Beautiful Views.',
  description:
    'Enjoy fresh, satisfying meals while relaxing in the peaceful surroundings of Koyana.',
  cta: { label: 'Enquire for Meals', path: '/contact' },
  // Replace with real Diamond Hill Resort dining photography — placeholders for layout only.
  images: {
    main: {
      src: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
      alt: 'Fresh home-style Indian meal served with rice at the resort',
    },
    secondary: {
      src: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80',
      alt: 'Warm curry served with rice and roti, resort dining',
    },
  },
}
