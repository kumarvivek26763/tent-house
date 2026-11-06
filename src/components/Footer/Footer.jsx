import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import FooterBrand from './FooterBrand'
import FooterNavigation from './FooterNavigation'
import FooterServices from './FooterServices'
import FooterContact from './FooterContact'
import FooterBottom from './FooterBottom'
import { useLanguage } from '../../i18n/useLanguage'
import './Footer.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * SOCIAL LINKS
 * No social media profiles have been configured, so the callers below render
 * nothing — the area is omitted gracefully instead of shipping placeholder
 * URLs. When profiles exist, add entries here as { id, label, href, Icon };
 * FooterBrand maps them to its icons row automatically.
 */
const SOCIAL_LINKS = []

/**
 * FOOTER — ORCHESTRATOR
 * The site's final signature: a closing CTA band, four content columns and
 * a refined copyright bar. One GSAP timeline draws the top hairline and
 * staggers the bands in (once, reduced-motion aware); hover behaviour lives
 * in CSS plus one small Framer Motion lift on the CTA (Footer.jsx children
 * are not shared animation targets with any library).
 */
export default function Footer() {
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
          start: 'top 92%',
          once: true,
        },
      })

      tl.from('.ft__rule', { scaleX: 0, duration: 1 }, 0)
        .from('.ft__cta-line', { yPercent: 55, duration: 0.95 }, 0.1)
        .from(
          '.ft__cta-action, .ft__band',
          { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.09 },
          0.3,
        )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <footer className="ft" role="contentinfo">
      <div className="ft__rule" aria-hidden="true" />

      <div className="ft__inner">
        <div className="ft__cta">
          <p className="ft__cta-line">{t.footer.ctaLine}</p>
          <motion.a
            className="ft__cta-button"
            href="#contact"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            {t.footer.ctaButton}
          </motion.a>
        </div>

        <div className="ft__columns">
          <FooterBrand socialLinks={SOCIAL_LINKS} />
          <FooterNavigation />
          <FooterServices />
          <FooterContact />
        </div>

        <FooterBottom />
      </div>
    </footer>
  )
}
