import { useCallback, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import usePortfolioFilters from '../../hooks/usePortfolioFilters'
import useGallery from '../../hooks/useGallery'
import { PORTFOLIO_DEMO_VIDEOS } from '../../data/portfolioData'
import PortfolioHeader from './PortfolioHeader'
import PortfolioFilters from './PortfolioFilters'
import PortfolioGallery from './PortfolioGallery'
import PortfolioLightbox from './PortfolioLightbox'
import PortfolioNotice from './PortfolioNotice'
import { useLanguage } from '../../i18n/useLanguage'

/**
 * PORTFOLIO — SECTION ORCHESTRATOR
 * Owns filtered state + lightbox index. The lightbox is driven by an index
 * into the CURRENT filtered list so arrow navigation and wrap-around always
 * move within what the visitor can actually see on screen.
 *
 * Published images come from the Gallery API. Existing sample videos remain
 * as explicitly labelled demos once the live gallery has loaded; they are
 * never shown in place of empty or error states.
 */
export default function PortfolioSection() {
  const { t } = useLanguage()
  const { status, images, retry } = useGallery()

  const items = useMemo(
    () =>
      status === 'success'
        ? [...images, ...PORTFOLIO_DEMO_VIDEOS]
        : [],
    [status, images],
  )

  const { categories, category, setCategory, filtered } =
    usePortfolioFilters(items)
  const [activeIndex, setActiveIndex] = useState(null)
  const lastTriggerRef = useRef(null)

  const openAt = useCallback((index) => {
    /* Remember the exact card so focus can return to it on close. */
    lastTriggerRef.current = document.activeElement
    setActiveIndex(index)
  }, [])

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
        aria-busy={status === 'loading'}
      >
        <div className="portfolio__inner">
          <PortfolioHeader />

          {status === 'loading' && (
            <PortfolioNotice title={t.portfolio.loading} />
          )}

          {status === 'error' && (
            <PortfolioNotice
              role="alert"
              title={t.portfolio.errorTitle}
              message={t.portfolio.error}
              actionLabel={t.portfolio.retry}
              onAction={retry}
            />
          )}

          {status === 'empty' && (
            <PortfolioNotice
              title={t.portfolio.emptyTitle}
              message={t.portfolio.empty}
              actionLabel={t.portfolio.retry}
              onAction={retry}
            />
          )}

          {status === 'success' && (
            <>
              <PortfolioFilters
                categories={categories}
                active={category}
                onSelect={setCategory}
              />

              {filtered.length > 0 ? (
                <PortfolioGallery
                  items={filtered}
                  category={category}
                  onOpen={openAt}
                />
              ) : (
                <PortfolioNotice
                  title={t.portfolio.filteredEmptyTitle}
                  message={t.portfolio.filteredEmpty}
                  actionLabel={t.portfolio.viewAll}
                  onAction={() => setCategory('All')}
                />
              )}
            </>
          )}

          <p className="portfolio__notice" role="note">
            {t.portfolio.notice}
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
