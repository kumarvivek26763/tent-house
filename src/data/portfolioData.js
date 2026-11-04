/**
 * PORTFOLIO DATA
 * ==============
 * TEMPORARY SAMPLE MEDIA
 * Replace with actual Vivek Tent House media URLs later.
 *
 * Image URLs: Pexels CDN (hotlink-stable, license-cleared) — every URL was
 * verified live before embedding: images.pexels.com/photos/<id>/...
 * Video URLs: Pexels video-files (verified 206 Partial Content, video/mp4).
 *
 * Sample imagery is NOT the work of Vivek Tent House; the section carries a
 * visible notice saying so until real project media replaces it.
 *
 * Schema (matches the future Spring Boot API response — add fields, never
 * rename; UI components treat this list as the single source of truth):
 * {
 *   id, title, category, type: 'image' | 'video',
 *   thumbnail, mediaUrl, description, featured,
 *   ratio (optional CSS aspect-ratio for masonry variety),
 *   alt (optional accessible text)
 * }
 */

const pexelsPhoto = (id, w = 1260) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`

export const PORTFOLIO_ITEMS = [
  {
    id: 1,
    title: 'Royal Courtyard Mandap',
    category: 'Weddings',
    type: 'image',
    thumbnail: pexelsPhoto(33417236),
    mediaUrl: pexelsPhoto(33417236),
    description: 'Ornate draped mandap framed by floral garlands in an open courtyard.',
    featured: true,
    ratio: '3 / 4',
  },
  {
    id: 2,
    title: 'A Wedding in Motion',
    category: 'Weddings',
    type: 'video',
    thumbnail: pexelsPhoto(32151746),
    mediaUrl:
      'https://videos.pexels.com/video-files/35300398/14956176_1920_1080_50fps.mp4',
    description: 'A cinematic clip of rose arrangements being dressed at a celebration venue.',
    featured: true,
    ratio: '16 / 11',
  },
  {
    id: 3,
    title: 'Palace Venue Draping',
    category: 'Tent Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(33417234),
    mediaUrl: pexelsPhoto(33417234),
    description: 'Grand outdoor venue arranged with florals under a clear blue sky.',
    featured: false,
    ratio: '4 / 3',
  },
  {
    id: 4,
    title: 'Golden Stage Columns',
    category: 'Stage Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(14395559),
    mediaUrl: pexelsPhoto(14395559),
    description: 'Gilded pillars and colour-forward florals dressing a wedding stage.',
    featured: false,
    ratio: '1 / 1',
  },
  {
    id: 5,
    title: 'Tables Aglow at Night',
    category: 'Lighting',
    type: 'image',
    thumbnail: pexelsPhoto(18090848),
    mediaUrl: pexelsPhoto(18090848),
    description: 'Illuminated dining tables and an open-air stage after dark.',
    featured: false,
    ratio: '3 / 4',
  },
  {
    id: 6,
    title: 'Silk Canopy in Daylight',
    category: 'Tent Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(33485968),
    mediaUrl: pexelsPhoto(33485968),
    description: 'Pastel drapes and white seating arranged across a courtyard setting.',
    featured: false,
    ratio: '4 / 3',
  },
  {
    id: 7,
    title: 'Floral Devotion in Motion',
    category: 'Weddings',
    type: 'video',
    thumbnail: pexelsPhoto(30871317),
    mediaUrl:
      'https://videos.pexels.com/video-files/35219420/14920470_1920_1080_100fps.mp4',
    description: 'Close view of ceremonial florals around a brass lamp lit for the occasion.',
    featured: false,
    ratio: '3 / 4',
  },
  {
    id: 8,
    title: 'Garden Strings at Dusk',
    category: 'Lighting',
    type: 'image',
    thumbnail: pexelsPhoto(38675796),
    mediaUrl: pexelsPhoto(38675796),
    description: 'Fairy-light strings laced through greenery as evening settles in.',
    featured: false,
    ratio: '3 / 4',
  },
  {
    id: 9,
    title: 'Ceremony Stage in Whites',
    category: 'Stage Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(33485973),
    mediaUrl: pexelsPhoto(33485973),
    description: 'All-white floral stage built for vows in an outdoor ceremony.',
    featured: false,
    ratio: '4 / 3',
  },
  {
    id: 10,
    title: 'First Dance Under Lights',
    category: 'Lighting',
    type: 'image',
    thumbnail: pexelsPhoto(10360900),
    mediaUrl: pexelsPhoto(10360900),
    description: 'A couple’s first dance beneath overhead fairy-light strings.',
    featured: false,
    ratio: '2 / 3',
  },
  {
    id: 11,
    title: 'Reception in White',
    category: 'Weddings',
    type: 'image',
    thumbnail: pexelsPhoto(36380132),
    mediaUrl: pexelsPhoto(36380132),
    description: 'Arranged reception seating with white chairs and elegant florals.',
    featured: false,
    ratio: '16 / 10',
  },
  {
    id: 12,
    title: 'Evening Under the Canopy',
    category: 'Tent Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(37958130),
    mediaUrl: pexelsPhoto(37958130),
    description: 'Generous canopy-lit arrangement with terracotta table styling.',
    featured: false,
    ratio: '3 / 4',
  },
]
