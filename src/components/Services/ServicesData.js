/**
 * Real venue photography, served from public/services (copied from the
 * client's "card Image" folder; replace by re-copying over these files).
 *
 * Titles, descriptions and feature lists live in src/i18n (services.items)
 * keyed by `id`, so display language can change without touching this file.
 */
const img = (name) => `/services/${name}.jpg`

export const SERVICES = [
  {
    id: 'wedding-tent',
    index: '01',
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
    image: img('event-hall'),
    gallery: [
      img('walkway-chandeliers'),
      img('tent-canopy-day'),
      img('stage-hall'),
      img('lighting-night'),
    ],
  },
]
