import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ContactInformation from './ContactInformation'
import BookingForm from './BookingForm'
import { useLanguage } from '../../i18n/useLanguage'
import './ContactBookingSection.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * CONTACT & BOOKING — SECTION ORCHESTRATOR
 * Mounted last (id="contact"), which finally gives the existing
 * href="#contact" link in the Services detail overlay a real target.
 * Owns the section header reveal; the left column animates itself inside
 * ContactInformation and the form rises as one block here. GSAP and Framer
 * Motion never touch the same nodes.
 */
export default function ContactBookingSection() {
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

      tl.from('.cb__rule', { scaleX: 0, duration: 0.9 }, 0)
        .from('.cb__eyebrow', { y: 16, autoAlpha: 0, duration: 0.7 }, 0.1)
        .from(
          '.cb__heading-line-inner',
          { yPercent: 72, duration: 1.05, stagger: 0.12 },
          0.16,
        )
        .from('.cb__copy, .cb__supporting', { y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.45)
        .from('.cb__form-panel', { y: 30, autoAlpha: 0, duration: 0.9 }, 0.6)
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section id="contact" className="cb" aria-labelledby="cb-heading">
      <div className="cb__inner">
        <header className="cb__header">
          <span aria-hidden="true" className="cb__rule" />
          <p className="cb__eyebrow">{t.contact.eyebrow}</p>
          <h2 id="cb-heading" className="cb__heading">
            {t.contact.headingLines.map((line, index) => (
              <span key={index} className="cb__heading-line">
                <span className="cb__heading-line-inner">{line}</span>
              </span>
            ))}
          </h2>
          <p className="cb__copy">{t.contact.copy}</p>
          <p className="cb__supporting">{t.contact.supporting}</p>
        </header>

        <div className="cb__grid">
          <ContactInformation />
          <div className="cb__form-panel">
            <BookingForm />
          </div>
        </div>
      </div>
    </section>
  )
}
