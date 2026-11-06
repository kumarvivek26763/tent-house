import { useLanguage } from '@/i18n/useLanguage'

export default function AboutHighlights() {
  const { t } = useLanguage()

  return (
    <ul className="about__highlights" role="list">
      {t.about.highlights.map((item) => (
        <li key={item.index} className="about__highlight">
          <span className="about__highlight-index" aria-hidden="true">
            {item.index}
          </span>
          <h3 className="about__highlight-title">{item.title}</h3>
          <p className="about__highlight-text">{item.text}</p>
        </li>
      ))}
    </ul>
  )
}
