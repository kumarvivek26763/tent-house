import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, ArrowRight, Check } from 'lucide-react'
import { getSmoothScroll } from '@/lib/smoothScroll.js'
import { useLanguage } from '@/i18n/useLanguage'
import ServiceImage from './ServiceImage.jsx'

/**
 * Expanded service view. While it is mounted, page scrolling is frozen both
 * through Lenis and the existing body lock class so the horizontal gallery
 * behind it keeps its exact scroll position for when it closes.
 */
export default function ServiceDetail({ service, onClose }) {
  const { t } = useLanguage()
  const title = service.title || t.services.untitled
  const gallery = Array.isArray(service.gallery) ? service.gallery : []
  const features = [
    service.priceLabel
      ? t.services.startingPrice(service.priceLabel)
      : null,
    service.category
      ? t.services.categoryLabel(service.category)
      : null,
  ].filter(Boolean)

  useEffect(() => {
    const smooth = getSmoothScroll()
    smooth?.lenis.stop()
    document.body.classList.add('is-scroll-locked')

    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('is-scroll-locked')
      smooth?.lenis.start()
    }
  }, [onClose])

  return (
    <div
      className="services__overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`service-title-${service.id}`}
    >
      <motion.div
        className="services__backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div
        className="services__detail"
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      >
        <div className="services__detail-topbar">
          <button
            type="button"
            className="services__detail-close"
            onClick={onClose}
            autoFocus
          >
            <X className="services__detail-close-icon" aria-hidden="true" />
            <span className="sr-only">{t.services.closeDetails}</span>
          </button>
        </div>

        <div className="services__detail-grid">
          <div className="services__detail-media">
            <motion.div
              layoutId={`service-photo-${service.id}`}
              className="services__detail-photo-wrap"
            >
              <ServiceImage
                key={service.image ?? 'fallback'}
                className="services__detail-photo"
                src={service.image}
                alt={t.services.fullVenueView(title)}
                loading="lazy"
                decoding="async"
              />
            </motion.div>

            {gallery.length > 0 && (
              <div className="services__detail-gallery">
                {gallery.map((src, i) => (
                  <ServiceImage
                    key={src + i}
                    className="services__detail-thumb"
                    src={src}
                    alt={t.services.galleryPhoto(title, i + 1)}
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="services__detail-body">
            <p className="services__detail-index" aria-hidden="true">
              {service.index}
            </p>

            <h3
              id={`service-title-${service.id}`}
              className="services__detail-title"
            >
              {title}
            </h3>

            {service.description && (
              <p className="services__detail-copy">{service.description}</p>
            )}

            {features.length > 0 && (
              <ul className="services__detail-features">
                {features.map((feature) => (
                  <li key={feature} className="services__detail-feature">
                    <Check
                      className="services__detail-feature-icon"
                      aria-hidden="true"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            )}

            <div className="services__detail-actions">
              <a className="services__detail-cta" href="#contact">
                {t.services.enquireNow}
                <ArrowRight className="services__detail-cta-icon" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
