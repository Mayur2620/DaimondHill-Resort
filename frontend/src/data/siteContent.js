// DEVELOPMENT FALLBACK ONLY — headingLine1/headingLine2/description and
// aboutContent.heading/description below only seed the defaults in
// SiteContentContext until the site_content API has real values (editable at
// /admin/content). Everything else here (eyebrow, images, highlights, CTAs)
// isn't part of the CMS and stays static.
export const heroContent = {
  eyebrow: 'Diamond Hill Resort · Koyana',
  headingLine1: 'Escape Into The',
  headingLine2: 'Beauty of Koyana',
  description:
    'Step onto misty hillsides and forested valleys — a luxury escape woven into the wilderness of Koyana, Maharashtra.',
  primaryCta: { label: 'Book Your Stay', path: '/booking' },
  secondaryCta: { label: 'Explore Experiences', path: '/experiences' },
  // Replace with real resort photography — placeholder sourced for layout only.
  image:
    'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?auto=format&fit=crop&w=1920&q=80',
  highlights: [
    { icon: 'star', label: '5-Star Luxury Experience' },
    { icon: 'mountain', label: 'Spectacular Mountain Views' },
    { icon: 'leaf', label: "Nature's Finest Offering" },
  ],
}

export const aboutContent = {
  eyebrow: 'About Diamond Hill Resort',
  heading: 'Experience Koyana at Diamond Hill Resort',
  description:
    'Surrounded by the natural beauty of Koyana, Diamond Hill Resort offers a peaceful escape for families, friends and nature lovers. Enjoy comfortable stays, beautiful landscapes, delicious food and memorable outdoor experiences.',
  highlights: [
    { icon: 'mapPin', label: 'Scenic Location' },
    { icon: 'bedDouble', label: 'Comfortable Stay' },
    { icon: 'trees', label: 'Nature Experiences' },
    { icon: 'users', label: 'Family Friendly' },
  ],
  cta: { label: 'Explore Experiences', path: '/experiences' },
  // Replace with real resort photography — placeholders sourced for layout only.
  images: {
    main: {
      src: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80',
      alt: 'Infinity pool overlooking the misty hills of Koyana at Diamond Hill Resort',
    },
    secondary: {
      src: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=900&q=80',
      alt: 'Resort deck overlooking the hills surrounding Diamond Hill Resort',
    },
  },
}
