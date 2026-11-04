import { useEffect, useState } from 'react'

/**
 * ACTIVE SECTION OBSERVER
 * Tracks which section currently occupies the middle band of the viewport
 * so the Navbar can highlight it. Uses one IntersectionObserver — no second
 * scroll listener, and it coexists with Lenis (which drives native scroll
 * position, not transforms).
 */
export default function useActiveSection(sectionIds) {
  const [active, setActive] = useState(sectionIds[0] ?? null)

  useEffect(() => {
    const targets = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      /* A narrow horizontal band at the viewport center: exactly one
         section overlaps it at a time, which is what "active" should mean. */
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    )

    for (const target of targets) observer.observe(target)

    return () => observer.disconnect()
  }, [sectionIds])

  return active
}
