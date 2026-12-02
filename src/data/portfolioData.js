/**
 * PORTFOLIO — FRONTEND-MANAGED DEMO VIDEOS
 * ========================================
 * The published gallery is fetched from the Spring Boot Gallery API. The
 * backend currently supports images only, so these existing sample videos
 * remain available as clearly-labelled demos once the live gallery loads.
 *
 * They are never used as an image fallback and never render beside the
 * empty/error states. Titles and descriptions continue to live in
 * src/i18n (portfolio.items) under `copyKey`.
 *
 * Video URLs: Pexels video files (video/mp4), verified before embedding.
 */

export const PORTFOLIO_DEMO_VIDEOS = [
  {
    id: 'demo-video-1',
    copyKey: 2,
    category: 'Weddings',
    type: 'video',
    isDemoVideo: true,
    thumbnail:
      'https://images.pexels.com/photos/32151746/pexels-photo-32151746.jpeg?auto=compress&cs=tinysrgb&w=1260',
    mediaUrl:
      'https://videos.pexels.com/video-files/35300398/14956176_1920_1080_50fps.mp4',
    featured: true,
    ratio: '16 / 11',
  },
  {
    id: 'demo-video-2',
    copyKey: 7,
    category: 'Weddings',
    type: 'video',
    isDemoVideo: true,
    thumbnail:
      'https://images.pexels.com/photos/30871317/pexels-photo-30871317.jpeg?auto=compress&cs=tinysrgb&w=1260',
    mediaUrl:
      'https://videos.pexels.com/video-files/35219420/14920470_1920_1080_100fps.mp4',
    featured: false,
    ratio: '3 / 4',
  },
]
