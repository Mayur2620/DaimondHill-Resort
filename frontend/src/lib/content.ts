// Copy for the Diamond Hill Resort one-page site, transcribed from the
// approved design. Swap image URLs for real resort photography when
// available — current images are landscape placeholders sourced only to
// match the layout's proportions.
//
// There's no in-house booking/enquiry system: every "enquire" / "plan your
// stay" CTA below redirects straight to the resort's WhatsApp with a
// contextual, pre-filled message instead.

import { directionsLink, whatsappCta } from './contact'

export const navLinks = [
  { label: 'Our resort', href: '#resort' },
  { label: 'Stays', href: '#stays' },
  { label: 'Experiences', href: '#experiences' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Find us', href: '#find-us' },
]

export const hero = {
  eyebrow: 'Kondhavale, Maharashtra',
  headingPlain: 'A little closer',
  headingItalic: 'to nature.',
  description: 'Slow mornings. Riverside moments. And a little more room to breathe.',
  primaryCta: { label: 'Find your escape', href: '#stays' },
  secondaryCta: { label: 'Discover the resort', href: '#resort' },
  image: '/images/photos/aerial-river-bend-far.webp',
  badge: 'Nature stays closer',
  footLeft: 'A riverside state of mind',
  footRight: 'Take a breath. Stay a while.',
}

export const bookingWidget = {
  eyebrow: 'Your next chapter',
  heading: 'Make it a getaway.',
  ctaLabel: 'Plan my stay',
}

export const about = {
  eyebrow: 'Welcome to Diamond Hill',
  headingPlain: 'Where the river slows,',
  headingItalic: 'so do you.',
  intro: 'Leave the everyday behind. Find a place that feels a little more like you.',
  body:
    'Here in Kondhavale, the river curves around green fields, palms sway beside quiet paths, and the hills become your horizon. Diamond Hill Resort is an invitation to pause, spend time together, and enjoy the simple pleasure of being somewhere beautiful.',
  cta: { label: 'Find your kind of stay', href: '#stays' },
  tag: 'Nature stays closer.',
  images: {
    main: {
      src: '/images/photos/aerial-wide-river-fields.webp',
      alt: 'Aerial view of the river winding past green fields and Diamond Hill Resort',
    },
    secondary: {
      src: '/images/photos/hills-and-resort.webp',
      alt: 'The resort grounds set against the forested hills near Kondhavale',
    },
    caption: 'A quieter kind of beautiful.',
  },
  pillars: [
    { label: 'By the riverside' },
    { label: 'Among green hills' },
    { label: 'Under open skies' },
    { label: 'Closer together' },
  ],
}

export const stays = {
  eyebrow: 'Settle in. Switch off.',
  headingPlain: 'Your own corner',
  headingItalic: 'of calm.',
  description:
    'A cosy base among the green, or time closer to the outdoors. Start with the stay that feels like you.',
  footnote: 'Every getaway is personal. Contact the resort for current stay options, rates, and inclusions.',
  cards: [
    {
      tag: 'Room stays',
      heading: 'A home among the hills',
      description:
        'Make yourself at home in the resort’s green surroundings. Ask about rooms, group accommodation, and the right fit for your visit.',
      cta: { label: 'Enquire about a stay', ...whatsappCta('Hi Diamond Hill Resort, I’d like to enquire about a room stay.') },
      image: {
        src: '/images/photos/guesthouse-exterior.webp',
        alt: 'A two-storey guest house at Diamond Hill Resort surrounded by greenery',
      },
    },
    {
      tag: 'Closer to the outdoors',
      heading: 'A little more adventure',
      description:
        'For the ones who feel at home under an open sky. Let us know you’re interested in camping and find out what’s possible for your dates.',
      cta: { label: 'Explore camping options', ...whatsappCta('Hi Diamond Hill Resort, I’m interested in camping options.') },
      image: {
        src: '/images/photos/aerial-camping-riverbank.webp',
        alt: 'Aerial view of the riverside camping grounds at Diamond Hill Resort',
      },
    },
  ],
}

export const amenities = {
  eyebrow: 'The little things, taken care of',
  headingPlain: 'Easy days.',
  headingItalic: 'Thoughtful comforts.',
  description: 'Simple conveniences to help you settle into your stay.',
  footnote: 'Services listed on the resort’s Google profile. Please confirm availability, meal inclusions, and any charges when booking.',
  items: [
    { icon: 'ParkingSquare', label: 'On-site parking', description: 'Arrive, park, and let your getaway begin.' },
    { icon: 'Coffee', label: 'Breakfast options', description: 'Ask about breakfast and meal arrangements.' },
    { icon: 'ConciergeBell', label: 'Room service', description: 'A little comfort, at your own pace.' },
    { icon: 'Wifi', label: 'Wi-Fi access', description: 'Stay connected when you need to.' },
    { icon: 'Clock', label: 'Front desk', description: 'Speak with the team about your arrival.' },
    { icon: 'PawPrint', label: 'Pet-friendly stays', description: 'Check arrangements for your four-legged friend.' },
  ],
}

export const experiences = {
  eyebrow: 'Less scrolling. More living.',
  headingPlain: 'Do a little.',
  headingItalic: 'Feel a lot.',
  description: 'Some of the best moments don’t need an itinerary. Just a beautiful setting and the time to enjoy it.',
  footCta: { label: 'Make it part of your enquiry', ...whatsappCta('Hi Diamond Hill Resort, I’d like to ask about river activities and local outings.') },
  footNote: 'Curious about river activities or local outings?',
  cards: [
    {
      tag: 'By the water',
      heading: 'Follow the slower current.',
      description: 'Find a spot by the riverside. Let the view do the talking.',
      image: {
        src: '/images/photos/riverside-rafting.webp',
        alt: 'A red rafting boat resting by the riverside at Diamond Hill Resort',
      },
    },
    {
      tag: 'Among the green',
      heading: 'Take the scenic pause.',
      description: 'Trade the usual view for palms, fields, and a wider sky.',
      image: {
        src: '/images/photos/aerial-river-bend-mid.webp',
        alt: 'River winding through palm-lined green fields near the resort',
      },
    },
    {
      tag: 'In good company',
      heading: 'Make time for your people.',
      description: 'Long conversations. Shared stories. Nowhere else to be.',
      image: {
        src: '/images/photos/aerial-river-bend-near.webp',
        alt: 'Forested hillside and riverbank surrounding the resort grounds',
      },
    },
  ],
}

export const dayPlanner = {
  eyebrow: 'A day, your way',
  headingPlain: 'Less on the agenda.',
  headingItalic: 'More in the moment.',
  image: {
    src: '/images/photos/aerial-resort-grounds.webp',
    alt: 'Resort grounds beside the river at Diamond Hill Resort',
  },
  imageCaption: 'Inspiration for your stay',
  tabs: [
    {
      label: 'Morning',
      icon: 'Sun',
      heading: 'Let the green set the pace.',
      description:
        'Start slowly. Take in the palms, the fields, and the quiet around you. There’s something lovely about a morning with a little less to do.',
      tag: 'No rush. Just right.',
    },
    {
      label: 'Afternoon',
      icon: 'Sun',
      heading: 'Follow the warmth, wherever it leads.',
      description:
        'Linger by the water, find some shade, or simply let the afternoon unfold at its own pace.',
      tag: 'Easy hours, well spent.',
    },
    {
      label: 'Evening',
      icon: 'Moon',
      heading: 'Let the quiet settle in.',
      description:
        'As the light softens, slow down further still — good company and a calmer pace are all you need.',
      tag: 'A gentle end to the day.',
    },
  ],
}

export const groupGetaway = {
  eyebrow: 'Good company. Great memories.',
  headingPlain: 'Bring your people.',
  headingItalic: 'Find your happy place.',
  description: [
    'A family weekend. A long-overdue catch-up.',
    'A small occasion that deserves a beautiful setting.',
  ],
  chips: ['Family time', 'Friends’ getaway', 'Special occasions'],
  cta: { label: 'Plan a group getaway', ...whatsappCta('Hi Diamond Hill Resort, I’d like to plan a group getaway.') },
  image: {
    src: '/images/photos/aerial-wide-river-fields.webp',
    alt: 'Aerial view of lush green fields surrounding Diamond Hill Resort',
  },
}

export const reel = {
  eyebrow: 'Now showing',
  headingPlain: 'Scenes from',
  headingItalic: 'the villa.',
}

export const gallery = {
  eyebrow: 'A window into our world',
  headingPlain: 'Wish you were',
  headingItalic: 'here.',
  description: ['A few glimpses of the place.', 'So many reasons to stay a little longer.'],
  filters: ['All photos', 'Riverside', 'Stays', 'Nature'],
  footnote: 'Real places. Real moments. All photos from our resort.',
  viewAllLabel: 'View all 9 photos',
  photos: [
    { caption: 'A riverside escape', tags: ['Riverside', 'Nature'], src: '/images/photos/aerial-wide-river-fields.webp' },
    { caption: 'Every shade of green', tags: ['Riverside', 'Nature'], src: '/images/photos/aerial-river-bend-far.webp' },
    { caption: 'Down by the river', tags: ['Riverside'], src: '/images/photos/riverside-rafting.webp' },
    { caption: 'Room to breathe', tags: ['Stays'], src: '/images/photos/guesthouse-exterior.webp' },
    { caption: 'Make yourself at home', tags: ['Stays', 'Nature'], src: '/images/photos/hills-and-resort.webp' },
    { caption: 'Closer to the outdoors', tags: ['Riverside', 'Stays'], src: '/images/photos/aerial-camping-riverbank.webp' },
    { caption: 'Around the resort', tags: ['Stays', 'Nature'], src: '/images/photos/aerial-resort-grounds.webp' },
    { caption: 'A warm welcome', tags: ['Nature'], src: '/images/photos/aerial-river-bend-mid.webp' },
    { caption: 'Nature, from above', tags: ['Nature'], src: '/images/photos/aerial-river-bend-near.webp' },
  ],
}

export const nearby = {
  eyebrow: 'A little further afield',
  headingPlain: 'More to discover.',
  headingItalic: 'At your own pace.',
  description: 'Make Diamond Hill your starting point for the Koyna region. Ask the resort about access and local conditions before setting out.',
  cta: { label: 'Ask about local outings', ...whatsappCta('Hi Diamond Hill Resort, I’d like to ask about local outings near Koyna.') },
  places: [
    { icon: 'Waves', name: 'Koyna Dam', mapQuery: 'Koyna Dam, Maharashtra', description: 'A change of scene by the water.', note: 'View on Maps' },
    { icon: 'Droplets', name: 'Ozarde Waterfall', mapQuery: 'Ozarde Waterfall, Maharashtra', description: 'A little closer to the wild.', note: 'View on Maps' },
    { icon: 'Mountain', name: 'Koyna Wildlife Sanctuary', mapQuery: 'Koyna Wildlife Sanctuary, Maharashtra', description: 'Explore the region’s greener side.', note: 'View on Maps' },
  ],
}

export const reviews = {
  heading: 'A stay worth sharing.',
  description: 'A little guest love, in their own words.',
  eyebrow: 'A little guest love',
  rating: 4.9,
  ratingNote: 'Rated on Google',
  readMoreLabel: 'Read guest reviews',
  listingNote: 'Listing checked December 2026',
  quote: 'Great experience best food, good service, excellent location.',
  author: { name: 'Aniket Maragaje', initials: 'AM', source: 'Google guest review' },
  highlights: [
    { label: 'The food', quote: '“best food”' },
    { label: 'The service', quote: '“good service”' },
    { label: 'The setting', quote: '“excellent location”' },
  ],
  highlightsNote: 'Excerpts from Aniket Maragaje’s Google guest review above.',
}

export const location = {
  eyebrow: 'The way to your getaway',
  headingPlain: 'A beautiful place',
  headingItalic: 'to arrive.',
  description: 'Follow the road to a little more green, a little more quiet, and a warm welcome.',
  cardLabel: 'Meet you here.',
  cardSub: 'Kondhavale, Maharashtra',
  image: {
    src: '/images/photos/aerial-river-bend-mid.webp',
    alt: 'Aerial view of the resort grounds beside the river',
  },
  callToAction: { label: 'Get directions' },
  secondaryAction: { label: 'Plan your visit', ...whatsappCta('Hi Diamond Hill Resort, I’d like help planning my visit.') },
  footnote: 'Call ahead for arrival guidance and the best route for your journey.',
}

export const faq = {
  eyebrow: 'Good to know',
  headingPlain: 'A few things',
  headingItalic: 'before you arrive.',
  description: 'Have something else in mind? We’re a phone call away.',
  cta: { label: 'Talk to the resort' },
  items: [
    {
      question: 'How can I book a stay?',
      answer:
        'Send your preferred dates, guest count, and interests to the resort on WhatsApp, or call directly. The team will confirm availability, rates, and your booking with you there.',
    },
    { question: 'What stay options can I enquire about?', answer: 'Room stays and riverside camping — ask the resort team which option best fits your group and dates.' },
    { question: 'Can I visit with a group or for an occasion?', answer: 'Yes — family weekends, friends’ getaways, and small occasions are all welcome. Let the resort know your group size when you enquire.' },
    { question: 'Are meals and activities included?', answer: 'Meal inclusions and activities vary by stay — please confirm details and any charges directly with the resort when booking.' },
    { question: 'Can I bring my pet?', answer: 'The resort offers pet-friendly stays — check current arrangements for your four-legged friend when you enquire.' },
    { question: 'Where is the resort located?', answer: 'Diamond Hill Resort, Govare Helwak Road, Kondhavale, Maharashtra 415207, India.' },
  ],
}

export const finalCta = {
  eyebrow: 'There’s a little escape waiting for you',
  headingPlain: 'Come for the view.',
  headingItalic: 'Stay for the feeling.',
  description: 'Choose your dates. Bring your people. We’ll help you take it from there.',
  cta: { label: 'Let’s plan your stay', ...whatsappCta('Hi Diamond Hill Resort, I’d like to plan my stay.') },
}

export const footer = {
  tagline: 'Nature stays closer. And the everyday feels a little further away.',
  columns: [
    {
      heading: 'Make yourself at home',
      links: [
        { label: 'Our resort', href: '#resort' },
        { label: 'Stay with us', href: '#stays' },
        { label: 'Services & comforts', href: '#amenities' },
        { label: 'Experiences', href: '#experiences' },
      ],
    },
    {
      heading: 'A little more to explore',
      links: [
        { label: 'Photo gallery', href: '#gallery' },
        { label: 'Around Koyna', href: '#nearby' },
        { label: 'Good to know', href: '#faq' },
        { label: 'Find us', href: '#find-us' },
      ],
    },
  ],
  planHeading: 'Let’s make a plan',
  planCta: { label: 'Plan your stay', ...whatsappCta('Hi Diamond Hill Resort, I’d like to plan my stay.') },
  copyright: '© 2026 Diamond Hill Resort. All rights reserved.',
  legalLinks: [
    { label: 'Find us on Google', href: directionsLink },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Back to top', href: '#top' },
  ],
}
