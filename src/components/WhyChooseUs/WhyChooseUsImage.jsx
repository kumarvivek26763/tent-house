import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '../../i18n/useLanguage'
import './WhyChooseUsSection.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * WHY CHOOSE US — SUPPORTING IMAGE
 * One cinematic reveal: the frame uncovers through a vertical clip-path
 * while the photograph settles from a 1.12 scale to 1 (once: true). After
 * the entrance, a gentle scroll-linked parallax drifts the photo inside its
 * mask (scrubbed, disabled for reduced motion).
 */
export default function WhyChooseUsImage({ image }) {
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
          start: 'top 82%',
          once: true,
        },
      })

      tl.from('.wcu__figure', {
        clipPath: 'inset(14% 8% 14% 8%)',
        duration: 1.15,
      }).from(
        '.wcu__figure-img',
        { scale: 1.12, duration: 1.3, ease: 'power2.out' },
        '<',
      )

      gsap.fromTo(
        '.wcu__figure-img',
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <figure ref={rootRef} className="wcu__figure-wrap">
      <div className="wcu__figure">
        <img
          className="wcu__figure-img"
          src={image.src}
          alt={t.wcu.imageAlt}
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption className="wcu__figure-caption" role="note">
        {t.wcu.imageCaption}
      </figcaption>
    </figure>
  )
}
