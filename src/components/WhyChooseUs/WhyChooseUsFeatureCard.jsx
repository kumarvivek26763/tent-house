import { motion } from 'framer-motion'
import { useLanguage } from '../../i18n/useLanguage'

/**
 * WHY CHOOSE US — FEATURE ROW
 * The row is a Framer Motion hover surface: "rest"/"hover" variants lift the
 * icon and deepen the number colour; the gold hairline underneath grows on
 * hover in CSS (a transform transition, no extra React work). The row's
 * entrance animation is owned by GSAP on the inner wrapper (see
 * WhyChooseUsFeatures) so the two libraries never animate the same element.
 */
export default function WhyChooseUsFeatureCard({ feature }) {
  const { t } = useLanguage()
  const copy = t.wcu.features[feature.id]
  const Icon = feature.icon

  return (
    <motion.li
      className="wcu__feature"
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      <div className="wcu__feature-inner">
        <motion.span
          aria-hidden="true"
          className="wcu__feature-num"
          variants={{
            rest: { color: 'rgba(201, 169, 110, 0.38)' },
            hover: { color: 'rgba(201, 169, 110, 1)' },
          }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          {feature.index}
        </motion.span>

        <motion.span
          aria-hidden="true"
          className="wcu__feature-icon"
          variants={{
            rest: { y: 0, color: 'rgba(201, 169, 110, 0.75)' },
            hover: { y: -3, color: 'rgba(201, 169, 110, 1)' },
          }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        >
          <Icon className="wcu__feature-icon-svg" strokeWidth={1.25} />
        </motion.span>

        <div className="wcu__feature-body">
          <h3 className="wcu__feature-title">{copy.title}</h3>
          <p className="wcu__feature-copy">{copy.description}</p>
        </div>
      </div>
    </motion.li>
  )
}
