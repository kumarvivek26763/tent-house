/**
 * NAVIGATION DATA
 * ===============
 * The structural source of truth for every section navigation on the site —
 * the Navbar (desktop + mobile menu) and the Footer Explore column both
 * consume this list, so the two can never drift apart. Display labels live in
 * src/i18n (navbar.links) and are looked up by `id`; destinations stay
 * language-independent.
 *
 * Sections verified against the actual components:
 *   home           — App.jsx wrapper around header + ViewfinderHero (the
 *                    integration layer in App.jsx provides the anchor)
 *   about          — AboutSection
 *   services       — ServicesSection
 *   portfolio      — PortfolioSection
 *   why-choose-us  — WhyChooseUsSection
 *   contact        — ContactBookingSection
 */

export const NAV_LINKS = [
  { id: 'home', href: '#home' },
  { id: 'about', href: '#about' },
  { id: 'services', href: '#services' },
  { id: 'portfolio', href: '#portfolio' },
  { id: 'why-choose-us', href: '#why-choose-us' },
  { id: 'contact', href: '#contact' },
]

/** Ids used by the active-section observer, matching NAV_LINKS order. */
export const SECTION_IDS = NAV_LINKS.map((link) => link.id)
