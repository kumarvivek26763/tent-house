import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import WhyChooseUsFeatureCard from './WhyChooseUsFeatureCard'
import './WhyChooseUsSection.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * WHY CHOOSE US — FEATURES
 * The four rows enter as one staggered group the first time the list scrolls
 * into view. GSAP animates this inner wrapper only; hover behaviour on the
 * row itself belongs to Framer Motion (FeatureCard).
 */
export default function WhyChooseUsFeatures({ features }) {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.from('.wcu__feature-inner', {
        y: 30,
        autoAlpha: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: root,
          start: 'top 78%',
          once: true,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <ul ref={rootRef} className="wcu__features" role="list">
      {features.map((feature) => (
        <WhyChooseUsFeatureCard key={feature.id} feature={feature} />
      ))}
    </ul>
  )
}
