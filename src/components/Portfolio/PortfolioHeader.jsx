import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './PortfolioSection.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * PORTFOLIO — HEADER
 * Eyebrow + serif display heading + supporting copy, revealed in one staged
 * timeline the first time the section scrolls into view (once: true).
 * Gsap Context lives on this section's root; scrubbed triggers only.
 */
export default function PortfolioHeader() {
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
      <p className="portfolio__eyebrow">The Portfolio</p>
      <h2 className="portfolio__heading">
        <span className="portfolio__heading-line">
          Every celebration has a story.
        </span>
        <span className="portfolio__heading-line">
          We make it unforgettable.
        </span>
      </h2>
      <p className="portfolio__lead">
        From intimate haldi mornings to century-banquet receptions, browse a
        selection of the stages, canopies and light we love to build. Every
        frame below is a starting point for the one we will craft with you.
      </p>
    </header>
  )
}
