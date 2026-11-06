import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Phone, Mail, MapPin } from 'lucide-react'
import ContactItem from './ContactItem'
import WhatsAppOptions from './WhatsAppOptions'
import { CONTACT_DATA, CONTACT_IMAGE, directionsUrl } from '../../data/contactData'
import { useLanguage } from '../../i18n/useLanguage'
import './ContactBookingSection.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * CONTACT INFORMATION — left column
 * Photograph on top, then the contact list (phones, WhatsApp options,
 * email, address with a Google Maps search link). Items rise in one
 * staggered wave once the list scrolls into view (GSAP owns the entrance;
 * Framer Motion is not involved on this column).
 */
export default function ContactInformation() {
  const { t } = useLanguage()
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: root,
          start: 'top 80%',
          once: true,
        },
      })

      tl.from('.cb__figure', {
        clipPath: 'inset(12% 10% 12% 10%)',
        duration: 1.1,
      }).from('.cb__figure-img', { scale: 1.1, duration: 1.25 }, '<')
        .from(
          '.cb__contact-item, .cb__whatsapp-area, .cb__info-note',
          { y: 24, autoAlpha: 0, duration: 0.75, stagger: 0.1 },
          0.55,
        )
    }, root)

    return () => ctx.revert()
  }, [])

  const { phoneNumbers } = CONTACT_DATA

  return (
    <div ref={rootRef} className="cb__information">
      <figure className="cb__figure-wrap">
        <div className="cb__figure">
          <img
            className="cb__figure-img"
            src={CONTACT_IMAGE.src}
            alt={t.contact.imageAlt}
            loading="lazy"
            decoding="async"
          />
        </div>
        <figcaption className="cb__figure-caption">
          {t.contact.imageCaption}
        </figcaption>
      </figure>

      <ul className="cb__contact-list" role="list">
        {phoneNumbers.map((phone) => {
          const phoneLabel = t.contact.phoneLabels[phone.id]
          return (
          <li key={phone.id}>
            <ContactItem icon={Phone} label={phoneLabel}>
              <a
                className="cb__contact-link"
                href={phone.href}
                aria-label={t.contact.callAria(phone.number, phoneLabel)}
              >
                {phone.number}
              </a>
            </ContactItem>
          </li>
          )
        })}

        <li>
          <ContactItem icon={Mail} label={t.contact.emailLabel}>
            <a
              className="cb__contact-link"
              href={`mailto:${CONTACT_DATA.email}`}
              aria-label={t.contact.emailAria(CONTACT_DATA.email)}
            >
              {CONTACT_DATA.email}
            </a>
          </ContactItem>
        </li>

        <li>
          <ContactItem icon={MapPin} label={t.contact.addressLabel}>
            <address className="cb__address">
              {CONTACT_DATA.address.village},
              <br />
              Post: {CONTACT_DATA.address.post},
              <br />
              {CONTACT_DATA.address.district}, {CONTACT_DATA.address.state},
              <br />
              PIN: {CONTACT_DATA.address.pincode}
            </address>
            <a
              className="cb__directions"
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.contact.mapsAria}
            >
              {t.contact.getDirections}
            </a>
          </ContactItem>
        </li>
      </ul>

      <WhatsAppOptions />

      <p className="cb__info-note">{t.contact.infoNote}</p>
    </div>
  )
}
