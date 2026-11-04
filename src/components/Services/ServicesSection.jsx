import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { SERVICES } from './ServicesData.js'
import ServiceCard from './ServiceCard.jsx'
import ServiceDetail from './ServiceDetail.jsx'
import './ServicesSection.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * Services reel. Two layouts driven by gsap.matchMedia:
 *  - Pinned (desktop, motion allowed): the section fixes to the viewport and
 *    the track translates right-to-left across `+= distance`, the distance
 *    recomputed from scrollWidth on every refresh. Progress 1:1 with scroll.
 *  - Flow (tablet/mobile or reduced motion): a native, snap-enabled
 *    horizontally scrollable strip whose scrollbar drives the same progress
 *    indicator; no forced desktop-style pinning.
 */
export default function ServicesSection() {
  const sectionRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const progressFillRef = useRef(null)

  const [activeService, setActiveService] = useState(null)
  const lastFocusRef = useRef(null)

  useLayoutEffect(() => {
    const root = sectionRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!root || !viewport || !track) return undefined

    const fill = () => progressFillRef.current

    const ctx = gsap.context(() => {
      gsap.set(
        ['.services__eyebrow', '.services__heading', '.services__copy'],
        { autoAlpha: 0, y: 24 },
      )
      gsap.to(
        ['.services__eyebrow', '.services__heading', '.services__copy'],
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.12,
          scrollTrigger: { trigger: root, start: 'top 78%', once: true },
        },
      )
    }, root)

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      root.dataset.mode = 'pinned'
      const ctxPin = gsap.context(() => {
        const distance = () => track.scrollWidth - viewport.clientWidth
        gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const node = fill()
              if (node) node.style.transform = `scaleX(${self.progress})`
            },
          },
        })
      }, root)
      return () => {
        ctxPin.revert()
        root.dataset.mode = ''
      }
    })

    mm.add('(max-width: 1023.98px), (prefers-reduced-motion: reduce)', () => {
      root.dataset.mode = 'flow'
      const onScroll = () => {
        const max = viewport.scrollWidth - viewport.clientWidth
        const node = fill()
        if (max > 0 && node) {
          node.style.transform = `scaleX(${viewport.scrollLeft / max})`
        }
      }
      viewport.addEventListener('scroll', onScroll, { passive: true })
      onScroll()
      return () => viewport.removeEventListener('scroll', onScroll)
    })

    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  const openService = useCallback((id, trigger) => {
    lastFocusRef.current = trigger ?? document.activeElement
    setActiveService(id)
  }, [])

  const closeService = useCallback(() => {
    setActiveService(null)
    lastFocusRef.current?.focus?.()
  }, [])

  const active = SERVICES.find((service) => service.id === activeService)

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="services"
        ref={sectionRef}
        className="services"
        data-mode="flow"
      >
        <div className="services__inner">
          <header className="services__header">
            <p className="services__eyebrow">What we offer</p>
            <h2 className="services__heading">
              Every detail makes the celebration.
            </h2>
            <p className="services__copy">
              From beautifully designed wedding venues to unforgettable
              celebrations, we bring every event to life with creativity,
              elegance and attention to detail.
            </p>
          </header>

          <div ref={viewportRef} className="services__viewport">
            <div ref={trackRef} className="services__track">
              {SERVICES.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  active={activeService === service.id}
                  onOpen={openService}
                />
              ))}
            </div>
          </div>

          <div className="services__progress" aria-hidden="true">
            <span ref={progressFillRef} className="services__progress-fill" />
          </div>
        </div>
      </section>

      <AnimatePresence>
        {active && (
          <ServiceDetail
            key={active.id}
            service={active}
            onClose={closeService}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
