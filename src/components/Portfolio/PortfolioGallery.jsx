import { AnimatePresence, motion } from 'framer-motion'
import PortfolioCard from './PortfolioCard'

const gridVariants = {
  hidden: { autoAlpha: 0 },
  visible: {
    autoAlpha: 1,
    transition: { when: 'beforeChildren', staggerChildren: 0.06 },
  },
  exit: { autoAlpha: 0, transition: { duration: 0.25 } },
}

/**
 * PORTFOLIO — GALLERY
 * CSS-columns masonry. On filter change the whole grid crossfades out and
 * the new list staggers in (AnimatePresence keyed by category), so items
 * never jump between column positions mid-animation.
 */
export default function PortfolioGallery({ items, category, onOpen }) {
  return (
    <AnimatePresence mode="wait">
      <motion.ul
        key={category}
        className="portfolio__grid"
        role="list"
        variants={gridVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {items.map((item, index) => (
          <PortfolioCard
            key={item.id}
            item={item}
            index={index}
            onOpen={onOpen}
          />
        ))}
      </motion.ul>
    </AnimatePresence>
  )
}
