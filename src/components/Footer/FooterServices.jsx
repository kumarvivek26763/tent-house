import { useLanguage } from '../../i18n/useLanguage'

/**
 * FOOTER — SERVICES LABELS
 * These are informational labels, not links: the Services section is a
 * horizontal reel without per-service anchor ids, so fake deep links would
 * be broken links. Clicking "Services" in the Explore column lands there.
 * Display labels come from src/i18n (footer.services).
 */
export default function FooterServices() {
  const { t } = useLanguage()

  return (
    <div className="ft__band ft__services">
      <h3 className="ft__heading">{t.footer.ourServices}</h3>
      <ul className="ft__link-list" role="list">
        {t.footer.services.map((label) => (
          <li key={label} className="ft__label">
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
