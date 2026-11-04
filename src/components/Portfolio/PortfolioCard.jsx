import { motion } from 'framer-motion'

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
        aria-label={`${item.title} — open ${item.type === 'video' ? 'video player' : 'larger view'}`}
      >
        <img
          className="portfolio__card-img"
          src={item.thumbnail}
          alt={item.alt || item.description}
          loading="lazy"
          decoding="async"
        />
        <span aria-hidden="true" className="portfolio__card-shade" />
        <span
          className={`portfolio__card-type${item.type === 'video' ? ' is-video' : ''}`}
        >
          {item.type === 'video' ? 'Video' : 'Photo'}
        </span>
        <span className="portfolio__card-caption">
          <span className="portfolio__card-title">{item.title}</span>
          <span className="portfolio__card-category">{item.category}</span>
        </span>
      </button>
    </motion.li>
  )
}
