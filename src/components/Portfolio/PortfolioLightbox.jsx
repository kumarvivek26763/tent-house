import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { getSmoothScroll } from '../../lib/smoothScroll'
import { useLanguage } from '../../i18n/useLanguage'
import PortfolioVideoPlayer from './PortfolioVideoPlayer'

const panel = {
  hidden: { autoAlpha: 0, y: 32, scale: 0.97 },
  visible: {
    autoAlpha: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
  exit: { autoAlpha: 0, y: 24, scale: 0.97, transition: { duration: 0.3 } },
}

const media = {
  hidden: { autoAlpha: 0, scale: 0.96 },
  visible: {
    autoAlpha: 1,
    scale: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
}

/**
 * PORTFOLIO — LIGHTBOX
 * Modal for a single selected item (image enlarged, or video played
 * on demand). Keyboard: Escape closes, ArrowLeft/ArrowRight step through
 * the currently filtered list (wrap-around). Focus lands on the close
 * button when it opens; the page behind is scroll-locked via Lenis.
 */
export default function PortfolioLightbox({ item, onClose, onPrev, onNext }) {
  const { t } = useLanguage()
  const copy = t.portfolio.items[item.id]
  const closeRef = useRef(null)

  /* Scroll lock — identical approach to ServiceDetail: stop Lenis, freeze
     body scroll, restore both on unmount. */
  useEffect(() => {
    const smooth = getSmoothScroll()
    const previousOverflow = document.body.style.overflow
    smooth?.lenis.stop()
    document.body.style.overflow = 'hidden'
    document.body.classList.add('is-scroll-locked')
    closeRef.current?.focus()
    return () => {
      smooth?.lenis.start()
      document.body.style.overflow = previousOverflow
      document.body.classList.remove('is-scroll-locked')
    }
  }, [])

  /* Keyboard: Esc / arrows. The video player consumes arrow keys while
     seeking, so ignore events originating inside form-ish controls. */
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') onPrev()
      if (event.key === 'ArrowRight') onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onPrev, onNext])

  return (
    <motion.div
      className="portfolio__lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div
        className="portfolio__lightbox-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.figure
        className="portfolio__lightbox-panel"
        variants={panel}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <button
          ref={closeRef}
          type="button"
          className="portfolio__lightbox-close"
          onClick={onClose}
          aria-label={t.portfolio.lightboxClose}
        >
          <X size={20} strokeWidth={1.5} />
        </button>

        <div className="portfolio__lightbox-stage">
          {item.type === 'video' ? (
            <PortfolioVideoPlayer item={item} />
          ) : (
            <motion.img
              key={item.id}
              className="portfolio__lightbox-img"
              src={item.mediaUrl}
              alt={copy.description}
              variants={media}
              initial="hidden"
              animate="visible"
            />
          )}

          <button
            type="button"
            className="portfolio__lightbox-nav is-prev"
            onClick={onPrev}
            aria-label={t.portfolio.previous}
          >
            <ChevronLeft size={22} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="portfolio__lightbox-nav is-next"
            onClick={onNext}
            aria-label={t.portfolio.next}
          >
            <ChevronRight size={22} strokeWidth={1.5} />
          </button>
        </div>

        <figcaption className="portfolio__lightbox-meta">
          <span className="portfolio__lightbox-kind">
            {t.portfolio.categories[item.category]} —{' '}
            {item.type === 'video'
              ? t.portfolio.kindVideo
              : t.portfolio.kindPhoto}
          </span>
          <h3 className="portfolio__lightbox-title">{copy.title}</h3>
          <p className="portfolio__lightbox-desc">{copy.description}</p>
        </figcaption>
      </motion.figure>
    </motion.div>
  )
}
