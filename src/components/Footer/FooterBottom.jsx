import { useLanguage } from '../../i18n/useLanguage'

/**
 * FOOTER — COPYRIGHT BAR
 * Year is computed at render, and the only credit is an honest one.
 */
export default function FooterBottom() {
  const { t } = useLanguage()
  const year = new Date().getFullYear()

  return (
    <div className="ft__bottom">
      <p>{t.footer.copyright(year)}</p>
      <p className="ft__bottom-note">{t.footer.note}</p>
    </div>
  )
}
