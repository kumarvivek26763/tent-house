import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react'
import {
  CONTACT_DATA,
  fullAddress,
  directionsUrl,
} from '../../data/contactData'

/**
 * FOOTER — CONTACT COLUMN
 * Every value comes from contactData.js — nothing duplicated here. Phones
 * ring through tel:, the WhatsApp chips open wa.me chats, email opens the
 * mail client, and the address line deep-links to a Google Maps search for
 * the supplied address (honest search link, not a verified pin).
 */
export default function FooterContact() {
  return (
    <div className="ft__band ft__contact">
      <h3 className="ft__heading">Reach Us</h3>

      <ul className="ft__link-list" role="list">
        {CONTACT_DATA.phoneNumbers.map((phone) => (
          <li key={phone.id}>
            <a
              className="ft__link ft__icon-link"
              href={phone.href}
              aria-label={`Call ${phone.number} — ${phone.label}`}
            >
              <Phone className="ft__icon" strokeWidth={1.25} aria-hidden="true" />
              {phone.number}
            </a>
          </li>
        ))}

        {CONTACT_DATA.whatsappNumbers.map((number) => (
          <li key={number.id}>
            <a
              className="ft__link ft__icon-link"
              href={`https://wa.me/${number.number}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${number.label} (opens WhatsApp in a new tab)`}
            >
              <MessageCircle
                className="ft__icon ft__icon-wa"
                strokeWidth={1.25}
                aria-hidden="true"
              />
              {number.label}
            </a>
          </li>
        ))}

        <li>
          <a
            className="ft__link ft__icon-link"
            href={`mailto:${CONTACT_DATA.email}`}
            aria-label={`Email ${CONTACT_DATA.email}`}
          >
            <Mail className="ft__icon" strokeWidth={1.25} aria-hidden="true" />
            {CONTACT_DATA.email}
          </a>
        </li>

        <li>
          <a
            className="ft__link ft__icon-link"
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Google Maps search for the business address (new tab)"
          >
            <MapPin className="ft__icon" strokeWidth={1.25} aria-hidden="true" />
            <span className="ft__address">{fullAddress}</span>
          </a>
        </li>
      </ul>
    </div>
  )
}
