import { useEffect, useRef } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import useImageFallback from '../../hooks/useImageFallback'
import { GALLERY_IMAGE_FALLBACK } from '../../services/galleryAdapter'
import { getPortfolioCopy } from './portfolioCopy'

/**
 * PORTFOLIO — VIDEO PLAYER
 * Mounted ONLY while the lightbox is open: `preload="none"` guarantees the
 * mp4 is never fetched from the grid. On unmount we pause, blank the src and
 * force a load() so the browser releases the buffered media. The URL rides
 * the src attribute (not a <source> child) on purpose: after blanking the
 * attribute there is nothing left for load() to select, so the cleanup can
 * never burst-fetch the media (also keeps React StrictMode double-mounting
 * in dev from issuing requests).
 */
export default function PortfolioVideoPlayer({ item }) {
  const { t } = useLanguage()
  const copy = getPortfolioCopy(item, t)
  const poster = useImageFallback(item.thumbnail, GALLERY_IMAGE_FALLBACK)
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined

    /* Re-apply the source after React StrictMode's development-only
       setup -> cleanup -> setup cycle, which would otherwise leave the
       attribute blanked by the cleanup below. */
    video.src = item.mediaUrl

    return () => {
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [item.mediaUrl])

  return (
    <video
      ref={videoRef}
      className="portfolio__lightbox-video"
      controls
      playsInline
      preload="none"
      poster={poster.src}
      aria-label={copy.title}
      src={item.mediaUrl}
    >
      {t.portfolio.videoFallback}
    </video>
  )
}
