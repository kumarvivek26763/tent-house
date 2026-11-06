import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, MessageCircle } from 'lucide-react'
import BookingFormField from './BookingFormField'
import {
  validateEnquiry,
  validateField,
  getTodayISO,
} from '../../utils/bookingValidation'
import { buildWhatsAppUrl } from '../../services/bookingService'
import { CONTACT_DATA, EVENT_TYPES, GUEST_COUNTS } from '../../data/contactData'
import { useLanguage } from '../../i18n/useLanguage'

const INITIAL_VALUES = {
  fullName: '',
  phone: '',
  email: '',
  eventType: '',
  eventDate: '',
  eventLocation: '',
  guestCount: '',
  message: '',
}

/** Focus order mirrors the DOM so "focus first error" is predictable. */
const FOCUS_ORDER = [
  'fullName',
  'phone',
  'email',
  'eventType',
  'eventDate',
  'eventLocation',
]

/**
 * BOOKING ENQUIRY FORM
 * State stays in plain objects; validation is delegated entirely to
 * utils/bookingValidation.js (which returns error codes); WhatsApp deep links
 * are built by the service module. Submission is honest: "SEND ENQUIRY"
 * validates and, because no backend exists yet, unlocks the two
 * Continue-with-WhatsApp actions — it never claims an enquiry was sent,
 * stored or confirmed. Option values posted to the API stay English.
 */
export default function BookingForm() {
  const { t } = useLanguage()
  const copy = t.contact.form
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [enquiryReady, setEnquiryReady] = useState(false)
  const todayISO = getTodayISO()

  const fieldError = (name) =>
    errors[name] ? t.contact.validation[errors[name]] : ''

  const setField = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    /* Any edit invalidates the "ready" state — it must be re-earned by
       submitting again, keeping the status message truthful. */
    setEnquiryReady(false)
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const handleBlur = (name) => (event) => {
    const code = validateField(name, event.target.value)
    setErrors((current) => ({ ...current, [name]: code }))
    if (code) setEnquiryReady(false)
  }

  const focusFirstInvalid = (errs) => {
    const first = FOCUS_ORDER.find((name) => errs[name])
    if (first) document.getElementById(`CB-${first}`)?.focus()
  }

  /* Shared by SEND ENQUIRY and both WhatsApp actions — one validator, one
     truth. Returns true when everything is valid. */
  const runValidation = () => {
    const found = validateEnquiry(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setEnquiryReady(false)
      focusFirstInvalid(found)
      return false
    }
    return true
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (runValidation()) setEnquiryReady(true)
  }

  const openWhatsApp = (whatsappNumber) => {
    if (!runValidation()) return
    /* Open in a new tab for the customer to review and send manually
       there — nothing is claimed as delivered by us. */
    window.open(
      buildWhatsAppUrl(whatsappNumber, values),
      '_blank',
      'noopener,noreferrer',
    )
  }

  const describedBy = (name) =>
    errors[name] ? `CB-${name}-error` : undefined

  return (
    <form
      className="cb__form"
      onSubmit={handleSubmit}
      noValidate
      aria-label={copy.aria}
    >
      <header className="cb__form-header">
        <h3 className="cb__form-title">{copy.title}</h3>
        <p className="cb__form-support">{copy.support}</p>
      </header>

      <div className="cb__form-grid">
        <BookingFormField
          id="CB-fullName"
          label={copy.labels.fullName}
          required
          error={fieldError('fullName')}
        >
          <input
            id="CB-fullName"
            className="cb__input"
            type="text"
            name="fullName"
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => setField('fullName', e.target.value)}
            onBlur={handleBlur('fullName')}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={describedBy('fullName')}
          />
        </BookingFormField>

        <BookingFormField
          id="CB-phone"
          label={copy.labels.phone}
          required
          error={fieldError('phone')}
        >
          <input
            id="CB-phone"
            className="cb__input"
            type="tel"
            inputMode="tel"
            name="phone"
            autoComplete="tel"
            placeholder={copy.placeholders.phone}
            value={values.phone}
            onChange={(e) => setField('phone', e.target.value)}
            onBlur={handleBlur('phone')}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy('phone')}
          />
        </BookingFormField>

        <BookingFormField
          id="CB-email"
          label={copy.labels.email}
          optionalLabel={copy.optional}
          error={fieldError('email')}
        >
          <input
            id="CB-email"
            className="cb__input"
            type="email"
            name="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => setField('email', e.target.value)}
            onBlur={handleBlur('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email')}
          />
        </BookingFormField>

        <BookingFormField
          id="CB-eventType"
          label={copy.labels.eventType}
          required
          error={fieldError('eventType')}
        >
          <select
            id="CB-eventType"
            className="cb__input cb__select"
            name="eventType"
            value={values.eventType}
            onChange={(e) => setField('eventType', e.target.value)}
            onBlur={handleBlur('eventType')}
            aria-invalid={Boolean(errors.eventType)}
            aria-describedby={describedBy('eventType')}
          >
            <option value="" disabled>
              {copy.selectEventType}
            </option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {copy.eventTypes[type]}
              </option>
            ))}
          </select>
        </BookingFormField>

        <BookingFormField
          id="CB-eventDate"
          label={copy.labels.eventDate}
          required
          error={fieldError('eventDate')}
        >
          <input
            id="CB-eventDate"
            className="cb__input cb__date"
            type="date"
            name="eventDate"
            min={todayISO}
            value={values.eventDate}
            onChange={(e) => setField('eventDate', e.target.value)}
            onBlur={handleBlur('eventDate')}
            aria-invalid={Boolean(errors.eventDate)}
            aria-describedby={describedBy('eventDate')}
          />
        </BookingFormField>

        <BookingFormField
          id="CB-guestCount"
          label={copy.labels.guestCount}
          optionalLabel={copy.optional}
        >
          <select
            id="CB-guestCount"
            className="cb__input cb__select"
            name="guestCount"
            value={values.guestCount}
            onChange={(e) => setField('guestCount', e.target.value)}
          >
            <option value="">{copy.selectRange}</option>
            {GUEST_COUNTS.map((range) => (
              <option key={range} value={range}>
                {copy.guestCounts[range]}
              </option>
            ))}
          </select>
        </BookingFormField>

        <BookingFormField
          id="CB-eventLocation"
          label={copy.labels.eventLocation}
          required
          error={fieldError('eventLocation')}
        >
          <input
            id="CB-eventLocation"
            className="cb__input"
            type="text"
            name="eventLocation"
            value={values.eventLocation}
            onChange={(e) => setField('eventLocation', e.target.value)}
            onBlur={handleBlur('eventLocation')}
            aria-invalid={Boolean(errors.eventLocation)}
            aria-describedby={describedBy('eventLocation')}
          />
        </BookingFormField>

        <BookingFormField
          id="CB-message"
          label={copy.labels.message}
          optionalLabel={copy.optional}
        >
          <textarea
            id="CB-message"
            className="cb__input cb__textarea"
            name="message"
            rows={4}
            placeholder={copy.placeholders.message}
            value={values.message}
            onChange={(e) => setField('message', e.target.value)}
          />
        </BookingFormField>
      </div>

      <div className="cb__actions">
        <button type="submit" className="cb__submit">
          {copy.submit}
          <Send className="cb__submit-icon" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <p className="cb__form-status" aria-live="polite">
          {enquiryReady ? copy.status : ''}
        </p>

        <div className="cb__whatsapp-continue">
          {CONTACT_DATA.whatsappNumbers.map((number) => {
            const label = t.contact.whatsappLabels[number.id]
            return (
              <motion.button
                key={number.id}
                type="button"
                className="cb__continue"
                onClick={() => openWhatsApp(number.number)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                aria-label={copy.continueAria(label)}
              >
                <MessageCircle
                  className="cb__continue-icon"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                {copy.continueWith(label)}
              </motion.button>
            )
          })}
        </div>

        <p className="cb__actions-note">{copy.note}</p>
      </div>
    </form>
  )
}
