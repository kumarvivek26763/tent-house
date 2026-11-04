import { useCallback, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import usePortfolioFilters from '../../hooks/usePortfolioFilters'
import { PORTFOLIO_ITEMS } from '../../data/portfolioData'
import PortfolioHeader from './PortfolioHeader'
import PortfolioFilters from './PortfolioFilters'
import PortfolioGallery from './PortfolioGallery'
import PortfolioLightbox from './PortfolioLightbox'

/**
 * PORTFOLIO — SECTION ORCHESTRATOR
 * Owns filtered state + lightbox index. The lightbox is driven by an index
 * into the CURRENT filtered list so arrow navigation and wrap-around always
 * move within what the visitor can actually see on screen.
 */
export default function PortfolioSection() {
  const { category, setCategory, filtered } =
    usePortfolioFilters(PORTFOLIO_ITEMS)
  const [activeIndex, setActiveIndex] = useState(null)
  const lastTriggerRef = useRef(null)

  const openAt = useCallback(
    (index) => {
      /* Remember the exact card so focus can return to it on close. */
      lastTriggerRef.current = document.activeElement
      setActiveIndex(index)
    },
    [],
  )

  const close = useCallback(() => {
    setActiveIndex(null)
    lastTriggerRef.current?.focus?.()
    lastTriggerRef.current = null
  }, [])

  const step = useCallback(
    (delta) =>
      setActiveIndex((current) =>
        current === null
          ? current
          : (current + delta + filtered.length) % filtered.length,
      ),
    [filtered.length],
  )

  const activeItem =
    activeIndex === null ? null : filtered[activeIndex] ?? null

  /* Closing the lightbox mid-video keeps the player mounted through
     AnimatePresence's exit; the video module releases its own media on
     unmount, which fires once exit completes. */

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="portfolio"
        className="portfolio"
        aria-labelledby="portfolio-heading"
      >
        <div className="portfolio__inner">
          <PortfolioHeader />
          <PortfolioFilters active={category} onSelect={setCategory} />
          <PortfolioGallery
            items={filtered}
            category={category}
            onOpen={openAt}
          />
          <p className="portfolio__notice" role="note">
            Imagery shown here is licensed sample media while the Vivek Tent
            House project archive is curated — every design we deliver is
            built to your brief, not to a template.
          </p>
        </div>
      </section>

      <AnimatePresence>
        {activeItem && (
          <PortfolioLightbox
            key={activeItem.id}
            item={activeItem}
            onClose={close}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
