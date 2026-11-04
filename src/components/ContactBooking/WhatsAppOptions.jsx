import { MessageCircle, ArrowUpRight } from 'lucide-react'
import { CONTACT_DATA } from '../../data/contactData'

/**
 * WHATSAPP OPTIONS
 * The left-column WhatsApp contact area: a dedicated block with the two
 * business numbers as clearly separate, labelled chat links — never two
 * identical buttons. Plain wa.me links (no pre-filled text); the form
 * carries the pre-filled enquiry variant.
 */
export default function WhatsAppOptions() {
  return (
    <div className="cb__whatsapp-area">
      <span className="cb__whatsapp-title">
        <MessageCircle
          className="cb__whatsapp-title-icon"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        WhatsApp
      </span>
      <div className="cb__whatsapp-list">
        {CONTACT_DATA.whatsappNumbers.map((number) => (
          <a
            key={number.id}
            className="cb__whatsapp-option"
            href={`https://wa.me/${number.number}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {number.label}
            <ArrowUpRight className="cb__whatsapp-arrow" aria-hidden="true" />
            <span className="sr-only">(opens WhatsApp in a new tab)</span>
          </a>
        ))}
      </div>
    </div>
  )
}
