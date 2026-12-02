import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Send, MessageCircle } from 'lucide-react'
import BookingFormField from './BookingFormField'
import {
  validateEnquiry,
  validateField,
  getTodayISO,
} from '../../utils/bookingValidation'
import {
  buildWhatsAppUrl,
  submitBookingEnquiry,
} from '../../services/bookingService'
import { CONTACT_DATA, EVENT_TYPES, GUEST_COUNTS } from '../../data/contactData'
import useServices from '../../hooks/useServices'
import { useLanguage } from '../../i18n/useLanguage'

const INITIAL_VALUES = {
  fullName: '',
  phone: '',
  email: '',
  eventType: '',
  eventDate: '',
  eventLocation: '',
  guestCount: '',
  serviceIds: [],
  message: '',
}

const IDLE_SUBMISSION = {
  status: 'idle',
  id: null,
  errorCode: null,
}

const FOCUS_ORDER = [
  'fullName',
  'phone',
  'email',
  'eventType',
  'eventDate',
  'eventLocation',
  'serviceIds',
]

const SERVER_FIELD_MAP = {
  customerName: 'fullName',
  customerPhone: 'phone',
  customerEmail: 'email',
  eventType: 'eventType',
  eventDate: 'eventDate',
  eventLocation: 'eventLocation',
  serviceIds: 'serviceIds',
  message: 'message',
}

function getSubmissionErrorCode(error) {
  if (error?.code === 'timeout') return 'timeout'
  if (error?.code === 'network_error') return 'network'
  if (error?.status === 404) return 'serviceUnavailable'
  if (error?.status === 400) return 'validation'
  return 'server'
}

function mapServerFieldErrors(details) {
  const fieldErrors = details?.fieldErrors
  if (!fieldErrors || typeof fieldErrors !== 'object') return null

  const mapped = {}
  for (const field of Object.keys(fieldErrors)) {
    const clientField = SERVER_FIELD_MAP[field]
    if (clientField) mapped[clientField] = 'serverInvalid'
  }

  return Object.keys(mapped).length > 0 ? mapped : null
}

export default function BookingForm() {
  const { t } = useLanguage()
  const copy = t.contact.form
  const { status: servicesStatus, services, retry: retryServices } = useServices()
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [submission, setSubmission] = useState(IDLE_SUBMISSION)
  const submitControllerRef = useRef(null)
  const todayISO = getTodayISO()
  const isSubmitting = submission.status === 'submitting'
  const submitDisabled = isSubmitting || servicesStatus !== 'success'
  const selectedServiceNames = services
    .filter((service) => values.serviceIds.includes(service.id))
    .map((service) => service.title)

  useEffect(
    () => () => {
      submitControllerRef.current?.abort()
    },
    [],
  )

  const fieldError = (name) =>
    errors[name] ? t.contact.validation[errors[name]] : ''

  const statusText =
    submission.status === 'submitting'
      ? copy.sending
      : submission.status === 'success'
        ? submission.id
          ? copy.successRef(submission.id)
          : copy.success
        : submission.status === 'error'
          ? copy.submitErrors[submission.errorCode] || copy.submitErrors.default
          : ''

  const setField = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setSubmission(IDLE_SUBMISSION)
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const toggleService = (id) => {
    setValues((current) => {
      const selected = current.serviceIds.includes(id)
      return {
        ...current,
        serviceIds: selected
          ? current.serviceIds.filter((serviceId) => serviceId !== id)
          : [...current.serviceIds, id],
      }
    })
    setSubmission(IDLE_SUBMISSION)
    setErrors((current) => {
      if (!current.serviceIds) return current
      const next = { ...current }
      delete next.serviceIds
      return next
    })
  }

  const handleBlur = (name) => (event) => {
    const code = validateField(name, event.target.value)
    setErrors((current) => ({ ...current, [name]: code }))
  }

  const focusFirstInvalid = (errs) => {
    const first = FOCUS_ORDER.find((name) => errs[name])
    if (!first) return

    if (first === 'serviceIds') {
      document
        .querySelector('#CB-serviceIds input:not(:disabled)')
        ?.focus()
      return
    }

    document.getElementById(`CB-${first}`)?.focus()
  }

  const runValidation = ({ requireServices = true } = {}) => {
    const found = validateEnquiry(values)
    if (!requireServices) delete found.serviceIds
    setErrors(found)
    if (Object.keys(found).length > 0) {
      focusFirstInvalid(found)
      return false
    }
    return true
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    setSubmission(IDLE_SUBMISSION)
    if (!runValidation()) return

    const controller = new AbortController()
    submitControllerRef.current = controller
    setSubmission({ status: 'submitting', id: null, errorCode: null })

    try {
      const data = await submitBookingEnquiry(values, values.serviceIds, {
        signal: controller.signal,
      })
      if (controller.signal.aborted) return

      setValues(INITIAL_VALUES)
      setErrors({})
      setSubmission({
        status: 'success',
        id: Number.isFinite(data?.id) ? data.id : null,
        errorCode: null,
      })
    } catch (error) {
      if (controller.signal.aborted || error?.name === 'AbortError') return

      const serverFieldErrors = mapServerFieldErrors(error?.details)
      if (serverFieldErrors) {
        setErrors(serverFieldErrors)
        focusFirstInvalid(serverFieldErrors)
      }

      setSubmission({
        status: 'error',
        id: null,
        errorCode: getSubmissionErrorCode(error),
      })
    } finally {
      if (submitControllerRef.current === controller) {
        submitControllerRef.current = null
      }
    }
  }

  const openWhatsApp = (whatsappNumber) => {
    if (!runValidation({ requireServices: false })) return
    setSubmission(IDLE_SUBMISSION)
    window.open(
      buildWhatsAppUrl(whatsappNumber, values, selectedServiceNames),
      '_blank',
      'noopener,noreferrer',
    )
  }

  const describedBy = (name) =>
    errors[name] ? `CB-${name}-error` : undefined

  const serviceDescribedBy = errors.serviceIds
    ? 'CB-serviceIds-hint CB-serviceIds-error'
    : 'CB-serviceIds-hint'

  return (
    <form
      className="cb__form"
      onSubmit={handleSubmit}
      noValidate
      aria-label={copy.aria}
      aria-busy={isSubmitting}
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
            maxLength={100}
            value={values.fullName}
            onChange={(e) => setField('fullName', e.target.value)}
            onBlur={handleBlur('fullName')}
            disabled={isSubmitting}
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
            maxLength={15}
            placeholder={copy.placeholders.phone}
            value={values.phone}
            onChange={(e) => setField('phone', e.target.value)}
            onBlur={handleBlur('phone')}
            disabled={isSubmitting}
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
            maxLength={150}
            value={values.email}
            onChange={(e) => setField('email', e.target.value)}
            onBlur={handleBlur('email')}
            disabled={isSubmitting}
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
            disabled={isSubmitting}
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
            disabled={isSubmitting}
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
            disabled={isSubmitting}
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
            maxLength={255}
            value={values.eventLocation}
            onChange={(e) => setField('eventLocation', e.target.value)}
            onBlur={handleBlur('eventLocation')}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.eventLocation)}
            aria-describedby={describedBy('eventLocation')}
          />
        </BookingFormField>

        <BookingFormField
          id="CB-serviceIds"
          label={copy.labels.services}
          required
          isGroup
          error={fieldError('serviceIds')}
        >
          <div className="cb__service-picker">
            <p id="CB-serviceIds-hint" className="cb__service-hint">
              {copy.servicesHint}
            </p>

            {servicesStatus === 'loading' && (
              <p className="cb__service-note" role="status">
                {copy.servicesLoading}
              </p>
            )}

            {servicesStatus === 'error' && (
              <div className="cb__service-note" role="alert">
                <span>{copy.servicesError}</span>
                <button
                  type="button"
                  className="cb__service-retry"
                  onClick={retryServices}
                >
                  {copy.servicesRetry}
                </button>
              </div>
            )}

            {servicesStatus === 'empty' && (
              <p className="cb__service-note" role="status">
                {copy.servicesEmpty}
              </p>
            )}

            {servicesStatus === 'success' && (
              <div
                id="CB-serviceIds"
                className="cb__service-options"
                role="group"
                aria-labelledby="CB-serviceIds-label"
                aria-describedby={serviceDescribedBy}
                aria-invalid={Boolean(errors.serviceIds)}
                aria-required="true"
              >
                {services.map((service) => {
                  const selected = values.serviceIds.includes(service.id)
                  return (
                    <label
                      key={service.id}
                      className={`cb__service-option${selected ? ' is-selected' : ''}`}
                    >
                      <input
                        type="checkbox"
                        className="cb__service-checkbox"
                        value={service.id}
                        checked={selected}
                        onChange={() => toggleService(service.id)}
                        disabled={isSubmitting}
                      />
                      <span className="cb__service-body">
                        <span className="cb__service-name">
                          {service.title}
                        </span>
                        {service.priceLabel && (
                          <span className="cb__service-price">
                            {t.services.startingPrice(service.priceLabel)}
                          </span>
                        )}
                      </span>
                    </label>
                  )
                })}
              </div>
            )}
          </div>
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
            maxLength={4900}
            placeholder={copy.placeholders.message}
            value={values.message}
            onChange={(e) => setField('message', e.target.value)}
            disabled={isSubmitting}
          />
        </BookingFormField>
      </div>

      <div className="cb__actions">
        <button
          type="submit"
          className="cb__submit"
          disabled={submitDisabled}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? copy.sending : copy.submit}
          <Send className="cb__submit-icon" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <p
          className={`cb__form-status${
            submission.status === 'error' ? ' is-error' : ''
          }`}
          aria-live="polite"
          role={submission.status === 'error' ? 'alert' : undefined}
        >
          {statusText}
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
                disabled={isSubmitting}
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
