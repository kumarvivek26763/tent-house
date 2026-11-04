import { footerLinkLabel, NAV_LINKS } from '../../data/navigationData'

/**
 * FOOTER — QUICK NAVIGATION
 * Consumes the shared navigation configuration (src/data/navigationData.js)
 * so the Footer and Navbar can never point at different destinations.
 */
export default function FooterNavigation() {
  return (
    <nav className="ft__band ft__nav" aria-label="Footer">
      <h3 className="ft__heading">Explore</h3>
      <ul className="ft__link-list" role="list">
        {NAV_LINKS.map((link) => (
          <li key={link.id}>
            <a className="ft__link" href={link.href}>
              {footerLinkLabel(link)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
