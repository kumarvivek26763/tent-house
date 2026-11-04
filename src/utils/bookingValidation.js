/**
 * BOOKING VALIDATION
 * ==================
 * Pure functions — no React, no DOM. Returns localized field messages that
 * the form renders next to each control, so validation logic can later move
 * server-side (Spring Boot) without touching UI code.
 */

const PHONE_10 = /^[6-9]\d{9}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Normalizes an Indian mobile number to its bare 10 digits, accepting an
 * optional +91/91 prefix with optional space or dash. Returns null when the
 * number is not a plausible Indian mobile.
 */
export function normalizeIndianPhone(raw) {
  const digits = String(raw).replace(/[^\d]/g, '')
  let ten = digits
  if (ten.length === 12 && ten.startsWith('91')) ten = ten.slice(2)
  else if (ten.length === 11 && ten.startsWith('0')) ten = ten.slice(1)
  return PHONE_10.test(ten) ? ten : null
}

export function isValidEmail(raw) {
  return EMAIL.test(String(raw).trim())
}

export function getTodayISO() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function isInThePast(isoDate) {
  return isoDate < getTodayISO()
}

/** All required field ids, in tab order — used to focus the first error. */
export const REQUIRED_FIELDS = [
  'fullName',
  'phone',
  'eventType',
  'eventDate',
  'eventLocation',
]

/**
 * Validates one field on its own (used for blur-time feedback). Returns an
 * empty string when the value is acceptable.
 */
export function validateField(name, value) {
  switch (name) {
    case 'fullName': {
      const trimmed = String(value).trim()
      if (!trimmed) return 'Please enter your full name.'
      if (trimmed.length < 2) return 'Name looks too short.'
      return ''
    }
    case 'phone': {
      if (!String(value).trim()) return 'Please enter your phone number.'
      if (!normalizeIndianPhone(value)) {
        return 'Enter a valid Indian mobile number, e.g. 7677902122 or +91 76779 02122.'
      }
      return ''
    }
    case 'email':
      return String(value).trim() && !isValidEmail(value)
        ? 'Enter a valid email address.'
        : ''
    case 'eventType':
      return value ? '' : 'Please choose your event type.'
    case 'eventDate': {
      if (!value) return 'Please choose your event date.'
      if (isInThePast(value)) return 'Pick a date that is not in the past.'
      return ''
    }
    case 'eventLocation':
      return String(value).trim() ? '' : 'Please tell us where the event is.'
    default:
      return ''
  }
}

/**
 * Validates everything at once. Optional fields (email when provided,
 * guest count, message) stay permissive; the returned object carries a
 * message ONLY for fields that failed, so the form keeps data untouched.
 */
export function validateEnquiry(values) {
  const errors = {}
  for (const name of Object.keys(values)) {
    const message = validateField(name, values[name])
    if (message) errors[name] = message
  }
  return errors
}
