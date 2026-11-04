import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/**
 * Modules (ServiceDetail, future overlays) need the live instance to stop and
 * start scrolling without prop drilling through App.
 */
let active = null

export function getSmoothScroll() {
  return active
}

/**
 * Lenis drives its RAF through the GSAP ticker so the smooth scroll, the
 * pinned canvas scrub and ScrollTrigger all advance on the same frame budget
 * instead of fighting each other.
 */
export function createSmoothScroll() {
  const reduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  if (reduced) return null

  const lenis = new Lenis({
    lerp: 0.09,
    wheelMultiplier: 0.9,
  })

  lenis.on('scroll', ScrollTrigger.update)

  /**
   * Anchor navigation is handled manually. Lenis's built-in `anchors` resolves
   * the destination from a layout whose pinned spacers are still settling, so
   * long jumps can drift hundreds of pixels. Here: settle the layout with a
   * ScrollTrigger refresh, ease to a fresh measurement, then re-snap once the
   * scroll has stopped if the pins moved the target underneath us.
   */
  let anchorPoll = null
  const settleAndScroll = (target) => {
    window.clearInterval(anchorPoll)
    ScrollTrigger.refresh()
    lenis.scrollTo(window.scrollY + target.getBoundingClientRect().top, {
      lock: true,
    })

    let tries = 16
    let last = -1
    anchorPoll = window.setInterval(() => {
      const y = window.scrollY
      const settled = Math.abs(y - last) < 0.5
      last = y
      // Not yet settled — keep polling (capped ~5s) until the scroller rests.
      if (!settled && tries-- > 0) return
      window.clearInterval(anchorPoll)
      anchorPoll = null
      // Once at rest, the remaining rect.top is the real drift.
      const gap = target.getBoundingClientRect().top
      if (Math.abs(gap) > 2) {
        lenis.scrollTo(window.scrollY + gap, { immediate: true })
      }
    }, 300)
  }

  const onClick = (event) => {
    if (event.defaultPrevented || event.button !== 0) return
    const link = event.target.closest?.('a[href^="#"]')
    if (!link) return
    const href = link.getAttribute('href')
    const id = href.slice(1)
    const target = id ? document.getElementById(id) : document.getElementById('home')
    if (!target) return
    event.preventDefault()
    history.replaceState(null, '', href)
    settleAndScroll(target)
  }

  const onHashChange = () => {
    const id = window.location.hash.slice(1)
    const target = id ? document.getElementById(id) : null
    if (!target) return
    settleAndScroll(target)
  }

  document.addEventListener('click', onClick)
  window.addEventListener('hashchange', onHashChange)

  const raf = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  active = {
    lenis,
    /**
     * Programmatic jumps that must land this frame.
     */
    scrollTo(target, options = {}) {
      lenis.scrollTo(target, { immediate: true, force: true, ...options })
    },
    destroy() {
      window.clearInterval(anchorPoll)
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHashChange)
      gsap.ticker.remove(raf)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      active = null
    },
  }
  return active
}
