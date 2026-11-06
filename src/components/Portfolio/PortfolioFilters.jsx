import { motion } from 'framer-motion'
import { PORTFOLIO_CATEGORIES } from '../../hooks/usePortfolioFilters'
import { useLanguage } from '../../i18n/useLanguage'

/**
 * PORTFOLIO — FILTER BAR
 * Category buttons; the active one carries a sliding hairline underline
 * (shared layoutId so it glides between buttons instead of popping).
 */
export default function PortfolioFilters({ active, onSelect }) {
  const { t } = useLanguage()

  return (
    <div
      className="portfolio__filters"
      role="group"
      aria-label={t.portfolio.filtersAria}
    >
      {PORTFOLIO_CATEGORIES.map((category) => {
        const isActive = category === active
        return (
          <button
            key={category}
            type="button"
            className={`portfolio__filter${isActive ? ' is-active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onSelect(category)}
          >
            {t.portfolio.categories[category]}
            {isActive && (
              <motion.span
                layoutId="portfolio-filter-underline"
                className="portfolio__filter-line"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
