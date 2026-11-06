import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '../../i18n/useLanguage'
import './WhyChooseUsSection.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * WHY CHOOSE US — HEADER
 * Gold rule scales in from the left, eyebrow rises, the two heading lines
 * wipe up behind a mask (overflow hidden wrapper), then the description
 * fades up. One timeline, triggered once — no scrub, no repeat.
 */
export default function WhyChooseUsHeader() {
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

      tl.from('.wcu__rule', { scaleX: 0, duration: 0.9 }, 0)
        .from('.wcu__eyebrow', { y: 16, autoAlpha: 0, duration: 0.7 }, 0.1)
        .from(
          '.wcu__heading-line-inner',
          { yPercent: 72, duration: 1.05, stagger: 0.14 },
          0.16,
        )
        .from(
          '.wcu__copy',
          { y: 22, autoAlpha: 0, duration: 0.85 },
          0.46,
        )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <header ref={rootRef} className="wcu__header">
      <span aria-hidden="true" className="wcu__rule" />
      <p className="wcu__eyebrow">{t.wcu.eyebrow}</p>
      <h2 id="wcu-heading" className="wcu__heading">
        <span className="wcu__heading-line">
          <span className="wcu__heading-line-inner">
            {t.wcu.headingLines[0]}
          </span>
        </span>
        <span className="wcu__heading-line">
          <span className="wcu__heading-line-inner">
            {t.wcu.headingLines[1]}
          </span>
        </span>
      </h2>
      <p className="wcu__copy">{t.wcu.copy}</p>
    </header>
  )
}
