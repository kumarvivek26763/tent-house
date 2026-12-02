/**
 * BOOKING VALIDATION
 * ==================
 * Pure functions — no React, no DOM. Returns stable error CODES (not display
 * copy); BookingForm maps each code through the active language's
 * `contact.validation` map. This keeps validation reusable by a future
 * Spring Boot endpoint and lets the UI translate errors live.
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
  'serviceIds',
]

/**
 * Validates one field on its own (used for blur-time feedback). Returns an
 * error code, or an empty string when the value is acceptable.
 */
export function validateField(name, value) {
  switch (name) {
    case 'fullName': {
      const trimmed = String(value).trim()
      if (!trimmed) return 'fullNameRequired'
      if (trimmed.length < 2) return 'fullNameShort'
      return ''
    }
    case 'phone': {
      if (!String(value).trim()) return 'phoneRequired'
      if (!normalizeIndianPhone(value)) return 'phoneInvalid'
      return ''
    }
    case 'email':
      return String(value).trim() && !isValidEmail(value)
        ? 'emailInvalid'
        : ''
    case 'eventType':
      return value ? '' : 'eventTypeRequired'
    case 'eventDate': {
      if (!value) return 'eventDateRequired'
      if (isInThePast(value)) return 'eventDatePast'
      return ''
    }
    case 'eventLocation':
      return String(value).trim() ? '' : 'eventLocationRequired'
    case 'serviceIds':
      return Array.isArray(value) && value.length > 0
        ? ''
        : 'serviceIdsRequired'
    default:
      return ''
  }
}

/**
 * Validates everything at once. Optional fields (email when provided,
 * guest count, message) stay permissive; the returned object carries a code
 * ONLY for fields that failed, so the form keeps data untouched.
 */
export function validateEnquiry(values) {
  const errors = {}
  for (const name of Object.keys(values)) {
    const code = validateField(name, values[name])
    if (code) errors[name] = code
  }
  return errors
}
