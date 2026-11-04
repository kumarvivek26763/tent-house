/**
 * NAVIGATION DATA
 * ===============
 * The single source of truth for every section navigation on the site —
 * the Navbar (desktop + mobile menu) and the Footer Explore column both
 * consume this list, so the two can never drift apart.
 *
 * Sections verified against the actual components:
 *   home           — App.jsx wrapper around header + ViewfinderHero (the
 *                    integration layer in App.jsx provides the anchor)
 *   about          — AboutSection
 *   services       — ServicesSection
 *   portfolio      — PortfolioSection
 *   why-choose-us  — WhyChooseUsSection
 *   contact        — ContactBookingSection
 *
 * `label` is the Navbar term ("Contact"); `footerLabel` (when different)
 * is the richer Footer term ("Contact & Booking").
 */

export const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About Us', href: '#about', footerLabel: 'About Us' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'portfolio', label: 'Portfolio', href: '#portfolio' },
  { id: 'why-choose-us', label: 'Why Choose Us', href: '#why-choose-us' },
  {
    id: 'contact',
    label: 'Contact',
    href: '#contact',
    footerLabel: 'Contact & Booking',
  },
]

/** Footer view of the same configuration. */
export const footerLinkLabel = (link) => link.footerLabel ?? link.label

/** Ids used by the active-section observer, matching NAV_LINKS order. */
export const SECTION_IDS = NAV_LINKS.map((link) => link.id)
