import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '../../i18n/useLanguage'
import './PortfolioSection.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * PORTFOLIO — HEADER
 * Eyebrow + serif display heading + supporting copy, revealed in one staged
 * timeline the first time the section scrolls into view (once: true).
 * Gsap Context lives on this section's root; scrubbed triggers only.
 */
export default function PortfolioHeader() {
  const { t } = useLanguage()
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: root,
          start: 'top 80%',
          once: true,
        },
      })

      tl.from('.portfolio__rule', { scaleX: 0, duration: 0.9 }, 0)
        .from(
          '.portfolio__eyebrow',
          { y: 18, autoAlpha: 0, duration: 0.7 },
          0.1,
        )
        .from(
          '.portfolio__heading-line',
          { yPercent: 60, autoAlpha: 0, duration: 1, stagger: 0.12 },
          0.15,
        )
        .from(
          '.portfolio__lead',
          { y: 20, autoAlpha: 0, duration: 0.8 },
          0.4,
        )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <header ref={rootRef} className="portfolio__header">
      <span aria-hidden="true" className="portfolio__rule" />
      <p className="portfolio__eyebrow">{t.portfolio.eyebrow}</p>
      <h2 id="portfolio-heading" className="portfolio__heading">
        {t.portfolio.headingLines.map((line, index) => (
          <span key={index} className="portfolio__heading-line">
            {line}
          </span>
        ))}
      </h2>
      <p className="portfolio__lead">{t.portfolio.lead}</p>
    </header>
  )
}
