import { NAV_LINKS } from '../../data/navigationData'
import { useLanguage } from '../../i18n/useLanguage'

/**
 * FOOTER — QUICK NAVIGATION
 * Consumes the shared navigation configuration (src/data/navigationData.js)
 * so the Footer and Navbar can never point at different destinations.
 */
export default function FooterNavigation() {
  const { t } = useLanguage()

  const label = (link) =>
    link.id === 'contact'
      ? t.navbar.footerContact
      : t.navbar.links[link.id]

  return (
    <nav className="ft__band ft__nav" aria-label={t.footer.navAria}>
      <h3 className="ft__heading">{t.footer.explore}</h3>
      <ul className="ft__link-list" role="list">
        {NAV_LINKS.map((link) => (
          <li key={link.id}>
            <a className="ft__link" href={link.href}>
              {label(link)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
