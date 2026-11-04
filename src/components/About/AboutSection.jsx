import { Fragment, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight } from 'lucide-react'
import AboutHighlights from './AboutHighlights.jsx'
import './AboutSection.css'

gsap.registerPlugin(ScrollTrigger)

const HEADING = 'We turn your celebrations into timeless memories.'
const IMAGE =
  '/Images/about-venue.webp' /* Replaceable: a real Vivek Tent House venue photo. */

/**
 * Editorial About block. Motion lives in one scoped gsap.context: a single
 * intro timeline for the reveal choreography plus one scrub parallax and one
 * stagger for the highlights, each firing once. Reduced-motion visitors get
 * the plain static layout, and elements stay visible without JS because no
 * CSS hides anything by default — hidden states are set imperatively here,
 * before first paint (useLayoutEffect), so there is no flash of content.
 */
export default function AboutSection() {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const reduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (reduced) return undefined

    const ctx = gsap.context(() => {
      const words = root.querySelectorAll('.about__word')

      gsap.set(words, { yPercent: 115 })
      gsap.set(['.about__eyebrow', '.about__copy', '.about__tagline', '.about__cta'], {
        autoAlpha: 0,
        y: 22,
      })

      const intro = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: root,
          start: 'top 72%',
          once: true,
        },
      })

      intro
        // Left-to-right clip reveal with a counter zoom on the image.
        .fromTo(
          '.about__media',
          { clipPath: 'inset(0 100% 0 0)', autoAlpha: 0, y: 28 },
          {
            clipPath: 'inset(0 0% 0 0)',
            autoAlpha: 1,
            y: 0,
            duration: 1.2,
            ease: 'expo.out',
          },
        )
        .fromTo(
          '.about__img',
          { scale: 1.14 },
          { scale: 1, duration: 1.5, ease: 'expo.out' },
          0,
        )
        .to('.about__eyebrow', { autoAlpha: 1, y: 0, duration: 0.8 }, 0.35)
        .to(words, {
          yPercent: 0,
          duration: 0.95,
          ease: 'power4.out',
          stagger: 0.07,
        }, 0.45)
        .to('.about__copy', { autoAlpha: 1, y: 0, duration: 0.85 }, 0.75)
        .to('.about__tagline', { autoAlpha: 1, y: 0, duration: 0.8 }, 0.92)
        .to('.about__cta', { autoAlpha: 1, y: 0, duration: 0.8 }, 1.08)

      // Very subtle drift as the image crosses the viewport, riding the
      // built-in 112% canvas so no edge is ever exposed.
      gsap.fromTo(
        '.about__img',
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about__media',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        },
      )

      gsap.set('.about__highlight', { autoAlpha: 0, y: 26 })
      gsap.to('.about__highlight', {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.16,
        scrollTrigger: {
          trigger: '.about__highlights',
          start: 'top 85%',
          once: true,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section id="about" ref={rootRef} className="about">
      <div className="about__inner">
        <div className="about__grid">
          <figure className="about__media">
            <img
              className="about__img"
              src={IMAGE}
              alt="Wedding tent fully decorated by Vivek Tent House, with a floral canopy, stage drapes and celebration lighting"
              loading="lazy"
              decoding="async"
            />
            <div className="about__scrim" aria-hidden="true" />
          </figure>

          <div>
            <p className="about__eyebrow">About Vivek Tent House</p>

            <h2 className="about__heading" aria-label={HEADING}>
              {HEADING.split(' ').map((word, i) => (
                <Fragment key={i}>
                  <span className="about__word-mask" aria-hidden="true">
                    <span className="about__word">{word}</span>
                  </span>
                  {' '}
                </Fragment>
              ))}
            </h2>

            <p className="about__copy">
              At Vivek Tent House, we believe every celebration deserves to be
              extraordinary. We bring your special occasions to life with
              beautifully designed tent setups, elegant decorations and
              thoughtfully arranged event spaces. From intimate family
              gatherings to grand wedding celebrations, our focus is on creating
              welcoming, beautiful and memorable experiences. With creativity,
              dedication and attention to every detail, we help turn your vision
              into a celebration worth remembering.
            </p>

            <p className="about__tagline">
              Your celebration. Our creativity. Memories that last forever.
            </p>

            <a className="about__cta" href="#story">
              Discover our story
              <ArrowRight className="about__cta-icon" aria-hidden="true" />
            </a>
          </div>
        </div>

        <AboutHighlights />
      </div>
    </section>
  )
}
