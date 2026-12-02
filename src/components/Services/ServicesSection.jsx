import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import ServiceCard from './ServiceCard.jsx'
import ServiceDetail from './ServiceDetail.jsx'
import { useLanguage } from '@/i18n/useLanguage'
import useServices from '@/hooks/useServices'
import './ServicesSection.css'

gsap.registerPlugin(ScrollTrigger)

function ServicesNotice({ title, message, actionLabel, onAction, role = 'status' }) {
  return (
    <div className="services__state" role={role}>
      <span className="services__state-mark" aria-hidden="true" />
      <p className="services__state-title">{title}</p>
      {message && <p className="services__state-copy">{message}</p>}
      {onAction && (
        <button
          type="button"
          className="services__state-action"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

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
  const { t } = useLanguage()
  const { status, services, retry } = useServices()
  const sectionRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const progressFillRef = useRef(null)

  const [activeService, setActiveService] = useState(null)
  const lastFocusRef = useRef(null)

  useLayoutEffect(() => {
    const root = sectionRef.current
    if (!root) return undefined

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

    return () => ctx.revert()
  }, [])

  useLayoutEffect(() => {
    if (status !== 'success' || services.length === 0) return undefined

    const root = sectionRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!root || !viewport || !track) return undefined

    const fill = () => progressFillRef.current

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      root.dataset.mode = 'pinned'
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)

      if (distance() === 0) {
        root.dataset.mode = 'flow'
        return () => {
          root.dataset.mode = ''
        }
      }

      const ctxPin = gsap.context(() => {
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
      return () => {
        viewport.removeEventListener('scroll', onScroll)
        root.dataset.mode = ''
      }
    })

    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })

    return () => {
      window.cancelAnimationFrame(refreshId)
      mm.revert()
    }
  }, [status, services.length])

  const openService = useCallback((id, trigger) => {
    lastFocusRef.current = trigger ?? document.activeElement
    setActiveService(id)
  }, [])

  const closeService = useCallback(() => {
    setActiveService(null)
    lastFocusRef.current?.focus?.()
  }, [])

  const active = services.find((service) => service.id === activeService)

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="services"
        ref={sectionRef}
        className="services"
        data-mode="flow"
        aria-busy={status === 'loading'}
      >
        <div className="services__inner">
          <header className="services__header">
            <p className="services__eyebrow">{t.services.eyebrow}</p>
            <h2 className="services__heading">{t.services.heading}</h2>
            <p className="services__copy">{t.services.copy}</p>
          </header>

          {status === 'loading' && (
            <ServicesNotice title={t.services.loading} />
          )}

          {status === 'error' && (
            <ServicesNotice
              role="alert"
              title={t.services.errorTitle}
              message={t.services.error}
              actionLabel={t.services.retry}
              onAction={retry}
            />
          )}

          {status === 'empty' && (
            <ServicesNotice
              title={t.services.emptyTitle}
              message={t.services.empty}
              actionLabel={t.services.retry}
              onAction={retry}
            />
          )}

          {status === 'success' && (
            <>
              <div ref={viewportRef} className="services__viewport">
                <div ref={trackRef} className="services__track">
                  {services.map((service) => (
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
            </>
          )}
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
