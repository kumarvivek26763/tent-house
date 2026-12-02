import { CONTACT_DATA } from '../data/contactData'
import { normalizeIndianPhone } from '../utils/bookingValidation'
import { createEnquiry } from './enquiryApi'

export function buildEnquiryPayload(values, serviceNames = []) {
  return {
    fullName: String(values.fullName).trim(),
    phone: String(values.phone).trim(),
    email: String(values.email).trim(),
    eventType: String(values.eventType).trim(),
    eventDate: String(values.eventDate).trim(),
    eventLocation: String(values.eventLocation).trim(),
    guestCount: String(values.guestCount).trim(),
    message: String(values.message).trim(),
    services: serviceNames,
  }
}

export function buildEnquiryRequest(values, serviceIds = values.serviceIds ?? []) {
  const guestCount = String(values.guestCount ?? '').trim()
  const note = String(values.message ?? '').trim()
  const message = [
    guestCount ? `Guest count: ${guestCount}` : '',
    note,
  ]
    .filter(Boolean)
    .join('\n\n')

  return {
    customerName: String(values.fullName ?? '').trim(),
    customerPhone: normalizeIndianPhone(values.phone) ?? '',
    customerEmail: String(values.email ?? '').trim() || null,
    eventType: String(values.eventType ?? '').trim(),
    eventDate: String(values.eventDate ?? '').trim(),
    eventLocation: String(values.eventLocation ?? '').trim(),
    message: message || null,
    serviceIds: Array.isArray(serviceIds)
      ? serviceIds.map(Number).filter(Number.isInteger)
      : [],
  }
}

export async function submitBookingEnquiry(values, serviceIds, { signal } = {}) {
  return createEnquiry(buildEnquiryRequest(values, serviceIds), { signal })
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
export function buildWhatsAppMessage(values, serviceNames = []) {
  const enquiry = buildEnquiryPayload(values, serviceNames)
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
    `Services: ${enquiry.services.length ? enquiry.services.join(', ') : 'Not provided'}`,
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
export function buildWhatsAppUrl(whatsappNumber, values, serviceNames = []) {
  const text = buildWhatsAppMessage(values, serviceNames)
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`
}
