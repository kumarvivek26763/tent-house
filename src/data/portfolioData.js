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
 * Titles and descriptions live in src/i18n (portfolio.items) keyed by the
 * numeric `id`. `category` stays a stable English identifier because the
 * filter logic compares against it; only its displayed label is translated.
 *
 * Schema (matches the future Spring Boot API response — add fields, never
 * rename; UI components treat this list as the single source of truth):
 * {
 *   id, category, type: 'image' | 'video',
 *   thumbnail, mediaUrl, featured,
 *   ratio (optional CSS aspect-ratio for masonry variety)
 * }
 */

const pexelsPhoto = (id, w = 1260) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`

export const PORTFOLIO_ITEMS = [
  {
    id: 1,
    category: 'Weddings',
    type: 'image',
    thumbnail: pexelsPhoto(33417236),
    mediaUrl: pexelsPhoto(33417236),
    featured: true,
    ratio: '3 / 4',
  },
  {
    id: 2,
    category: 'Weddings',
    type: 'video',
    thumbnail: pexelsPhoto(32151746),
    mediaUrl:
      'https://videos.pexels.com/video-files/35300398/14956176_1920_1080_50fps.mp4',
    featured: true,
    ratio: '16 / 11',
  },
  {
    id: 3,
    category: 'Tent Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(33417234),
    mediaUrl: pexelsPhoto(33417234),
    featured: false,
    ratio: '4 / 3',
  },
  {
    id: 4,
    category: 'Stage Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(14395559),
    mediaUrl: pexelsPhoto(14395559),
    featured: false,
    ratio: '1 / 1',
  },
  {
    id: 5,
    category: 'Lighting',
    type: 'image',
    thumbnail: pexelsPhoto(18090848),
    mediaUrl: pexelsPhoto(18090848),
    featured: false,
    ratio: '3 / 4',
  },
  {
    id: 6,
    category: 'Tent Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(33485968),
    mediaUrl: pexelsPhoto(33485968),
    featured: false,
    ratio: '4 / 3',
  },
  {
    id: 7,
    category: 'Weddings',
    type: 'video',
    thumbnail: pexelsPhoto(30871317),
    mediaUrl:
      'https://videos.pexels.com/video-files/35219420/14920470_1920_1080_100fps.mp4',
    featured: false,
    ratio: '3 / 4',
  },
  {
    id: 8,
    category: 'Lighting',
    type: 'image',
    thumbnail: pexelsPhoto(38675796),
    mediaUrl: pexelsPhoto(38675796),
    featured: false,
    ratio: '3 / 4',
  },
  {
    id: 9,
    category: 'Stage Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(33485973),
    mediaUrl: pexelsPhoto(33485973),
    featured: false,
    ratio: '4 / 3',
  },
  {
    id: 10,
    category: 'Lighting',
    type: 'image',
    thumbnail: pexelsPhoto(10360900),
    mediaUrl: pexelsPhoto(10360900),
    featured: false,
    ratio: '2 / 3',
  },
  {
    id: 11,
    category: 'Weddings',
    type: 'image',
    thumbnail: pexelsPhoto(36380132),
    mediaUrl: pexelsPhoto(36380132),
    featured: false,
    ratio: '16 / 10',
  },
  {
    id: 12,
    category: 'Tent Decoration',
    type: 'image',
    thumbnail: pexelsPhoto(37958130),
    mediaUrl: pexelsPhoto(37958130),
    featured: false,
    ratio: '3 / 4',
  },
]
