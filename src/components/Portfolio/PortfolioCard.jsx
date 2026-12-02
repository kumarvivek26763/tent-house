import { motion } from 'framer-motion'
import { useLanguage } from '../../i18n/useLanguage'
import useImageFallback from '../../hooks/useImageFallback'
import { GALLERY_IMAGE_FALLBACK } from '../../services/galleryAdapter'
import {
  getPortfolioCategoryLabel,
  getPortfolioCopy,
} from './portfolioCopy'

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
  const copy = getPortfolioCopy(item, t)
  const categoryLabel = getPortfolioCategoryLabel(item, t)
  const image = useImageFallback(item.thumbnail, GALLERY_IMAGE_FALLBACK)
  const isVideo = item.type === 'video'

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
          isVideo
            ? t.portfolio.openVideo(copy.title)
            : t.portfolio.openPhoto(copy.title)
        }
      >
        <img
          {...image}
          className="portfolio__card-img"
          alt={copy.description || copy.title}
          loading="lazy"
          decoding="async"
        />
        <span aria-hidden="true" className="portfolio__card-shade" />
        <span className={`portfolio__card-type${isVideo ? ' is-video' : ''}`}>
          {item.isDemoVideo
            ? t.portfolio.demoVideo
            : isVideo
              ? t.portfolio.video
              : t.portfolio.photo}
        </span>
        <span className="portfolio__card-caption">
          <span className="portfolio__card-title">{copy.title}</span>
          <span className="portfolio__card-category">{categoryLabel}</span>
        </span>
      </button>
    </motion.li>
  )
}
