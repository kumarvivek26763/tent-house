/**
 * BOOKING SERVICE
 * ===============
 * Tranforming + (future) submitting booking enquiries. The UI reads only
 * from this module, so dropping in the Spring Boot REST call later means
 * editing this file alone — no component rewrites.
 *
 * The real submission endpoint DOES NOT EXIST yet. Nothing is invented:
 * `submitBookingEnquiry` throws until the API lands. The current flow
 * therefore guides the visitor to WhatsApp instead and never claims that an
 * enquiry was stored, received or confirmed.
 */

import { CONTACT_DATA } from '../data/contactData'

/**
 * The exact shape the future API is expected to persist. Kept in one place
 * now so the UI can already build payloads consistently.
 */
export function buildEnquiryPayload(values) {
  return {
    fullName: String(values.fullName).trim(),
    phone: String(values.phone).trim(),
    email: String(values.email).trim(),
    eventType: String(values.eventType).trim(),
    eventDate: String(values.eventDate).trim(),
    eventLocation: String(values.eventLocation).trim(),
    guestCount: String(values.guestCount).trim(),
    message: String(values.message).trim(),
  }
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

/** Renders a date input value (YYYY-MM-DD) as "05 Mar 2026" without
 * timezone drift — parsed manually, never through `new Date(string)`. */
export function formatEventDate(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return `${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`
}

/** "76779 02122" / "+91 7677902122" → displays "+91 7677902122". */
export function formatPhoneDisplay(raw) {
  const digits = String(raw).replace(/[^\d]/g, '')
  let ten = digits
  if (ten.length === 12 && ten.startsWith('91')) ten = ten.slice(2)
  else if (ten.length === 11 && ten.startsWith('0')) ten = ten.slice(1)
  return ten ? `+91 ${ten}` : String(raw).trim()
}

/**
 * Builds the exact enquiry text the customer reviews on the WhatsApp side
 * before pressing send there.
 */
export function buildWhatsAppMessage(values) {
  const enquiry = buildEnquiryPayload(values)
  const orNotProvided = (v) => v || 'Not provided'

  return [
    `Hello ${CONTACT_DATA.businessName},`,
    '',
    'I would like to enquire about booking your services.',
    '',
    `Name: ${orNotProvided(enquiry.fullName)}`,
    `Phone: ${formatPhoneDisplay(enquiry.phone)}`,
    `Email: ${orNotProvided(enquiry.email)}`,
    `Event Type: ${enquiry.eventType}`,
    `Event Date: ${formatEventDate(enquiry.eventDate)}`,
    `Event Location: ${enquiry.eventLocation}`,
    `Guest Count: ${orNotProvided(enquiry.guestCount)}`,
    `Message: ${orNotProvided(enquiry.message)}`,
    '',
    'Please contact me regarding availability and pricing.',
    '',
    'Thank you.',
  ].join('\n')
}

/**
 * wa.me deep link for one of the business WhatsApp numbers from
 * contactData (e.g. number: "917677902122"), message URL-encoded.
 */
export function buildWhatsAppUrl(whatsappNumber, values) {
  const text = buildWhatsAppMessage(values)
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`
}

/**
 * FUTURE: POST the enquiry payload to the Spring Boot API, e.g.
 *   POST /api/booking-enquiries
 * Intentionally unimplemented — throws so a stray call can never fake a
 * submission or pretend an enquiry reached a database.
 */
export async function submitBookingEnquiry() {
  throw new Error(
    'Online booking submission is not wired yet (Spring Boot API pending). The UI must guide visitors to WhatsApp instead.',
  )
}
