import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/i18n/useLanguage'

/**
 * One service card. The image panel carries a conditional layoutId so Framer
 * Motion can morph it into the detail view's shared photo while this card is
 * the active one; an id on inactive cards would make every card claim the
 * shared element.
 */
export default function ServiceCard({ service, active, onOpen }) {
  const { t } = useLanguage()
  const copy = t.services.items[service.id]

  return (
    <button
      type="button"
      className="services__card"
      aria-haspopup="dialog"
      aria-expanded={active}
      onClick={(event) => onOpen(service.id, event.currentTarget)}
    >
      <motion.div
        className="services__card-media"
        layoutId={active ? `service-photo-${service.id}` : undefined}
      >
        <img
          className="services__card-img"
          src={service.image}
          alt={copy.title}
          loading="lazy"
          decoding="async"
        />
        <div className="services__card-overlay" aria-hidden="true" />

        <span className="services__card-num" aria-hidden="true">
          {service.index}
        </span>

        <span className="services__card-caption">
          <span className="services__card-title">{copy.title}</span>
          <span className="services__card-cta">
            {t.services.cardCta}
            <ArrowUpRight className="services__card-cta-icon" aria-hidden="true" />
          </span>
        </span>
      </motion.div>
    </button>
  )
}
