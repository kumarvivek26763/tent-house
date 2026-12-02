import { formatCount, formatDate, formatDateTime } from './dashboardAdapter.js'

export const ENQUIRY_STATUSES = [
  'PENDING',
  'CONTACTED',
  'QUOTATION_SENT',
  'CONFIRMED',
  'REJECTED',
]

// Mirrors BookingService.CONVERTIBLE_ENQUIRY_STATUSES in the backend: only
// enquiries in these statuses can be converted into a booking.
export const CONVERTIBLE_STATUSES = Object.freeze(['CONTACTED', 'QUOTATION_SENT', 'CONFIRMED'])

// Mirrors EnquiryService.ALLOWED_TRANSITIONS in the backend. Terminal states
// (CONFIRMED, REJECTED) allow no further transitions.
export const STATUS_TRANSITIONS = Object.freeze({
  PENDING: Object.freeze(['CONTACTED', 'REJECTED']),
  CONTACTED: Object.freeze(['QUOTATION_SENT', 'CONFIRMED', 'REJECTED']),
  QUOTATION_SENT: Object.freeze(['CONFIRMED', 'REJECTED']),
  CONFIRMED: Object.freeze([]),
  REJECTED: Object.freeze([]),
})

export function allowedNextStatuses(status) {
  return STATUS_TRANSITIONS[status] ?? []
}

export function isTerminalStatus(status) {
  return allowedNextStatuses(status).length === 0
}

export function statusColor(status) {
  switch (status) {
    case 'PENDING':
      return 'var(--color-saffron-400)'
    case 'CONTACTED':
      return 'var(--color-champagne)'
    case 'QUOTATION_SENT':
      return 'var(--color-blush-400)'
    case 'CONFIRMED':
      return 'var(--color-gold-400)'
    case 'REJECTED':
      return 'var(--color-magenta-400)'
    default:
      return 'var(--border)'
  }
}

function toId(value) {
  if (value === null || value === undefined) {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function toText(value) {
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

export function normalizeEnquiry(raw) {
  const enquiry = raw ?? {}
  return {
    id: toId(enquiry.id),
    customerId: toId(enquiry.customerId),
    customerName: toText(enquiry.customerName),
    customerPhone: toText(enquiry.customerPhone),
    customerEmail: toText(enquiry.customerEmail),
    eventType: toText(enquiry.eventType),
    eventDate: toText(enquiry.eventDate),
    eventLocation: toText(enquiry.eventLocation),
    message: toText(enquiry.message),
    status: ENQUIRY_STATUSES.includes(enquiry.status) ? enquiry.status : null,
    services: (Array.isArray(enquiry.services) ? enquiry.services : []).map((service) => ({
      id: toId(service?.id),
      name: toText(service?.name),
      category: toText(service?.category),
      basePrice: service?.basePrice ?? null,
    })),
    createdAt: toText(enquiry.createdAt),
    updatedAt: toText(enquiry.updatedAt),
  }
}

export function normalizeEnquiryList(raw) {
  return (Array.isArray(raw) ? raw : []).map(normalizeEnquiry)
}

export function countByStatus(enquiries) {
  const counts = { PENDING: 0, CONTACTED: 0, QUOTATION_SENT: 0, CONFIRMED: 0, REJECTED: 0 }
  for (const enquiry of enquiries) {
    if (enquiry.status && counts[enquiry.status] !== undefined) {
      counts[enquiry.status] += 1
    }
  }
  return counts
}

export function distinctEventTypes(enquiries) {
  const types = new Set()
  for (const enquiry of enquiries) {
    if (enquiry.eventType) {
      types.add(enquiry.eventType)
    }
  }
  return [...types].sort((a, b) => a.localeCompare(b))
}

function searchHaystack(enquiry) {
  return [
    enquiry.customerName,
    enquiry.customerPhone,
    enquiry.customerEmail,
    enquiry.eventLocation,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

// Filters operate on the currently loaded list. The backend returns every
// enquiry in one response (no pagination), so this covers the whole dataset.
export function applyEnquiryFilters(enquiries, { search = '', status = 'ALL', eventType = 'ALL' } = {}) {
  const query = search.trim().toLowerCase()
  return enquiries.filter((enquiry) => {
    if (query && !searchHaystack(enquiry).includes(query)) {
      return false
    }
    if (status !== 'ALL' && enquiry.status !== status) {
      return false
    }
    if (eventType !== 'ALL' && enquiry.eventType !== eventType) {
      return false
    }
    return true
  })
}

export function sortEnquiries(enquiries, { sortBy = 'created-desc' } = {}) {
  const sorted = [...enquiries]
  const byCreated = (a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))
  const byEventDate = (a, b) => String(a.eventDate ?? '9999-12-31').localeCompare(String(b.eventDate ?? '9999-12-31'))
  const byEventDateDesc = (a, b) => String(b.eventDate ?? '').localeCompare(String(a.eventDate ?? ''))

  if (sortBy === 'created-asc') {
    sorted.sort((a, b) => String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? '')))
  } else if (sortBy === 'event-date-asc') {
    sorted.sort(byEventDate)
  } else if (sortBy === 'event-date-desc') {
    sorted.sort(byEventDateDesc)
  } else {
    sorted.sort(byCreated)
  }
  return sorted
}

export function formatEventDate(value) {
  // Date-only ISO strings parse as UTC midnight, which matches the UTC
  // formatter in dashboardAdapter and keeps the calendar day intact.
  if (!value || typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value)) {
    return null
  }
  return formatDate(value)
}

export { formatCount, formatDate, formatDateTime }
