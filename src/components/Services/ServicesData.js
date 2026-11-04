/**
 * Real venue photography, served from public/services (copied from the
 * client's "card Image" folder; replace by re-copying over these files).
 */
const img = (name) => `/services/${name}.jpg`

export const SERVICES = [
  {
    id: 'wedding-tent',
    index: '01',
    title: 'Wedding Tent Decoration',
    description:
      'From elegant pyramid canopies to grand pavilions, we design and dress tents that frame your celebration — drapes, florals, linens and seating orchestrated into one welcoming space.',
    features: [
      'Custom canopy layouts',
      'Premium drapes & linens',
      'Floral canopy styling',
      'Weather-ready rigging',
    ],
    image: img('tent-canopy-day'),
    gallery: [
      img('walkway-chandeliers'),
      img('event-hall'),
      img('stage-hall'),
      img('lighting-night'),
    ],
  },
  {
    id: 'wedding-stage',
    index: '02',
    title: 'Wedding Stage Decoration',
    description:
      'The place every eye returns to. We build stages with layered drapes, floral panels and focused lighting so the couple stays the centre of every frame.',
    features: [
      'Designer backdrops',
      'Floral stage panels',
      'Couple-zone styling',
      'Aisle & riser décor',
    ],
    image: img('stage-hall'),
    gallery: [
      img('event-hall'),
      img('walkway-chandeliers'),
      img('lighting-night'),
      img('tent-canopy-day'),
    ],
  },
  {
    id: 'lighting-sound',
    index: '03',
    title: 'Lighting & Sound',
    description:
      'Warm, well-balanced light and clear sound. We plan fixtures, colour and coverage around your venue so evenings glow and every word lands.',
    features: [
      'Ambient & fairy lighting',
      'Stage wash & spotlights',
      'PA & microphone coverage',
      'Synchronised entry sequences',
    ],
    image: img('lighting-night'),
    gallery: [
      img('walkway-chandeliers'),
      img('stage-hall'),
      img('event-hall'),
      img('tent-canopy-day'),
    ],
  },
  {
    id: 'event-decoration',
    index: '04',
    title: 'Event Decoration',
    description:
      'Complete decoration for the occasions around the big day — mehendi, sangeet, receptions and anniversaries — consistent with your theme from start to finish.',
    features: [
      'Entrance & pathway styling',
      'Table & stage dressing',
      'Theme props & backdrops',
      'On-day coordination',
    ],
    image: img('event-hall'),
    gallery: [
      img('walkway-chandeliers'),
      img('tent-canopy-day'),
      img('stage-hall'),
      img('lighting-night'),
    ],
  },
]
