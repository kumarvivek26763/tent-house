import { useEffect, useRef } from 'react'
import { useLanguage } from '../../i18n/useLanguage'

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
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    return () => {
      if (!video) return
      video.pause()
      video.src = ''
      video.load()
    }
  }, [])

  return (
    <video
      ref={videoRef}
      className="portfolio__lightbox-video"
      controls
      playsInline
      preload="none"
      poster={item.thumbnail}
      aria-label={t.portfolio.items[item.id].title}
      src={item.mediaUrl}
    >
      {t.portfolio.videoFallback}
    </video>
  )
}
