import { motion } from 'framer-motion'
import { useLanguage } from '../../i18n/useLanguage'

const cardVariants = {
  hidden: { autoAlpha: 0, y: 28 },
  visible: {
    autoAlpha: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
}

/**
 * PORTFOLIO — CARD
 * One masonry tile. Whole tile is a single button (one tab stop, whole-item
 * hit area); the media type chip ("Photo"/"Video") rides the top-right
 * corner and the caption deepens on hover/focus.
 */
export default function PortfolioCard({ item, onOpen, index }) {
  const { t } = useLanguage()
  const copy = t.portfolio.items[item.id]
  const categoryLabel = t.portfolio.categories[item.category]

  return (
    <motion.li
      className="portfolio__item"
      style={{ aspectRatio: item.ratio || '4 / 3' }}
      variants={cardVariants}
      whileInView="visible"
      initial="hidden"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    >
      <button
        type="button"
        className="portfolio__card"
        onClick={() => onOpen(index)}
        aria-label={
          item.type === 'video'
            ? t.portfolio.openVideo(copy.title)
            : t.portfolio.openPhoto(copy.title)
        }
      >
        <img
          className="portfolio__card-img"
          src={item.thumbnail}
          alt={copy.description}
          loading="lazy"
          decoding="async"
        />
        <span aria-hidden="true" className="portfolio__card-shade" />
        <span
          className={`portfolio__card-type${item.type === 'video' ? ' is-video' : ''}`}
        >
          {item.type === 'video' ? t.portfolio.video : t.portfolio.photo}
        </span>
        <span className="portfolio__card-caption">
          <span className="portfolio__card-title">{copy.title}</span>
          <span className="portfolio__card-category">{categoryLabel}</span>
        </span>
      </button>
    </motion.li>
  )
}
