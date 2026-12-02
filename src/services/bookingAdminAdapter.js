import { formatCount, formatDate, formatDateTime, formatInr } from './dashboardAdapter.js'

export const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']

// Mirrors BookingService.ALLOWED_TRANSITIONS in the backend. Terminal states
// (CANCELLED, COMPLETED) allow no further transitions.
export const STATUS_TRANSITIONS = Object.freeze({
  PENDING: Object.freeze(['CONFIRMED', 'CANCELLED']),
  CONFIRMED: Object.freeze(['COMPLETED', 'CANCELLED']),
  CANCELLED: Object.freeze([]),
  COMPLETED: Object.freeze([]),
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
    case 'CONFIRMED':
      return 'var(--color-gold-400)'
    case 'COMPLETED':
      return 'var(--color-blush-400)'
    case 'CANCELLED':
      return 'var(--color-magenta-400)'
    default:
      return 'var(--border)'
  }
}

export const PAYMENT_TYPES = ['ADVANCE', 'PARTIAL', 'FINAL']
export const PAYMENT_METHODS = ['CASH', 'UPI', 'BANK_TRANSFER']
export const PAYMENT_STATUSES = ['SUCCESS', 'FAILED', 'REFUNDED']
export const PAYMENT_SUMMARY_STATUSES = ['UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERPAID']
export const INVOICE_STATUSES = [
  'DRAFT',
  'ISSUED',
  'PARTIALLY_PAID',
  'PAID',
  'OVERDUE',
  'CANCELLED',
]
export const ALLOCATION_STATUSES = ['ALLOCATED', 'PARTIALLY_RETURNED', 'RETURNED', 'CLOSED']

export const BOOKING_FIELD_LIMITS = Object.freeze({
  eventType: 100,
  eventLocation: 255,
  notes: 5000,
  priceMaxIntegerDigits: 10,
  priceFractionDigits: 2,
})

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

function toAmount(value) {
  if (value === null || value === undefined) {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function normalizeBooking(raw) {
  const booking = raw ?? {}
  return {
    id: toId(booking.id),
    bookingNumber: toText(booking.bookingNumber),
    enquiryId: toId(booking.enquiryId),
    customerId: toId(booking.customerId),
    customerName: toText(booking.customerName),
    customerPhone: toText(booking.customerPhone),
    customerEmail: toText(booking.customerEmail),
    eventType: toText(booking.eventType),
    eventDate: toText(booking.eventDate),
    eventLocation: toText(booking.eventLocation),
    totalAmount: toAmount(booking.totalAmount),
    status: BOOKING_STATUSES.includes(booking.status) ? booking.status : null,
    notes: toText(booking.notes),
    services: (Array.isArray(booking.services) ? booking.services : []).map((service) => ({
      id: toId(service?.id),
      serviceId: toId(service?.serviceId),
      name: toText(service?.serviceName),
      category: toText(service?.category),
      agreedPrice: toAmount(service?.agreedPrice),
      quantity: toId(service?.quantity),
      subtotal: toAmount(service?.subtotal),
    })),
    createdAt: toText(booking.createdAt),
    updatedAt: toText(booking.updatedAt),
  }
}

export function normalizeBookingList(raw) {
  return (Array.isArray(raw) ? raw : []).map(normalizeBooking)
}

export function countByStatus(bookings) {
  const counts = { PENDING: 0, CONFIRMED: 0, COMPLETED: 0, CANCELLED: 0 }
  for (const booking of bookings) {
    if (booking.status && counts[booking.status] !== undefined) {
      counts[booking.status] += 1
    }
  }
  return counts
}

export function distinctEventTypes(bookings) {
  const types = new Set()
  for (const booking of bookings) {
    if (booking.eventType) {
      types.add(booking.eventType)
    }
  }
  return [...types].sort((a, b) => a.localeCompare(b))
}

function searchHaystack(booking) {
  return [
    booking.bookingNumber,
    booking.customerName,
    booking.customerPhone,
    booking.customerEmail,
    booking.eventLocation,
    booking.eventType,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

export function applyBookingFilters(
  bookings,
  { search = '', status = 'ALL', eventType = 'ALL' } = {},
) {
  const query = search.trim().toLowerCase()
  return bookings.filter((booking) => {
    if (query && !searchHaystack(booking).includes(query)) {
      return false
    }
    if (status !== 'ALL' && booking.status !== status) {
      return false
    }
    if (eventType !== 'ALL' && booking.eventType !== eventType) {
      return false
    }
    return true
  })
}

export function sortBookings(bookings, { sortBy = 'created-desc' } = {}) {
  const sorted = [...bookings]
  const byCreatedDesc = (a, b) =>
    String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))
  const byEventDate = (a, b) =>
    String(a.eventDate ?? '9999-12-31').localeCompare(String(b.eventDate ?? '9999-12-31'))
  const byEventDateDesc = (a, b) =>
    String(b.eventDate ?? '').localeCompare(String(a.eventDate ?? ''))
  const byAmountDesc = (a, b) => (b.totalAmount ?? -1) - (a.totalAmount ?? -1)
  const byAmountAsc = (a, b) =>
    (a.totalAmount ?? Number.POSITIVE_INFINITY) - (b.totalAmount ?? Number.POSITIVE_INFINITY)

  if (sortBy === 'created-asc') {
    sorted.sort((a, b) => String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? '')))
  } else if (sortBy === 'event-date-asc') {
    sorted.sort(byEventDate)
  } else if (sortBy === 'event-date-desc') {
    sorted.sort(byEventDateDesc)
  } else if (sortBy === 'amount-desc') {
    sorted.sort(byAmountDesc)
  } else if (sortBy === 'amount-asc') {
    sorted.sort(byAmountAsc)
  } else {
    sorted.sort(byCreatedDesc)
  }
  return sorted
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDateInput(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false
  }
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

const PRICE_PATTERN = /^\d{1,10}(\.\d{1,2})?$/

function isValidPriceInput(value) {
  return typeof value === 'string' && PRICE_PATTERN.test(value)
}

function normalizeServiceRows(rows) {
  return (Array.isArray(rows) ? rows : []).map((row) => ({
    serviceId: toId(row?.serviceId),
    quantity: typeof row?.quantity === 'string' ? row.quantity.trim() : row?.quantity ?? '',
    agreedPrice:
      row?.agreedPrice === null || row?.agreedPrice === undefined
        ? ''
        : String(row.agreedPrice).trim(),
  }))
}

export function validateBookingInput(values) {
  const errors = {}

  const customerId = toId(values.customerId)
  if (!customerId || customerId <= 0) {
    errors.customerId = 'required'
  }

  const eventType = typeof values.eventType === 'string' ? values.eventType.trim() : ''
  if (eventType === '') {
    errors.eventType = 'required'
  } else if (eventType.length > BOOKING_FIELD_LIMITS.eventType) {
    errors.eventType = 'too_long'
  }

  if (!isValidDateInput(values.eventDate)) {
    errors.eventDate = 'required'
  }

  const eventLocation =
    typeof values.eventLocation === 'string' ? values.eventLocation.trim() : ''
  if (eventLocation === '') {
    errors.eventLocation = 'required'
  } else if (eventLocation.length > BOOKING_FIELD_LIMITS.eventLocation) {
    errors.eventLocation = 'too_long'
  }

  const notes = typeof values.notes === 'string' ? values.notes.trim() : ''
  if (notes.length > BOOKING_FIELD_LIMITS.notes) {
    errors.notes = 'too_long'
  }

  const serviceRows = normalizeServiceRows(values.services)
  const serviceErrors = []
  let hasServiceError = false

  if (serviceRows.length === 0) {
    errors.services = 'required'
  }

  for (const row of serviceRows) {
    const rowErrors = {}
    if (!row.serviceId || row.serviceId <= 0) {
      rowErrors.serviceId = 'required'
    }
    const quantity = Number(row.quantity)
    if (row.quantity === '' || !Number.isInteger(quantity) || quantity < 1) {
      rowErrors.quantity = 'quantity_min'
    }
    if (row.agreedPrice !== '') {
      if (!isValidPriceInput(row.agreedPrice)) {
        rowErrors.agreedPrice = 'price_invalid'
      }
    }
    if (Object.keys(rowErrors).length > 0) {
      hasServiceError = true
    }
    serviceErrors.push(rowErrors)
  }

  if (hasServiceError) {
    errors.serviceRows = serviceErrors
  }

  return {
    errors,
    values: {
      customerId,
      eventType,
      eventDate: values.eventDate,
      eventLocation,
      notes,
      services: serviceRows,
    },
  }
}

export function buildBookingPayload(cleanValues) {
  return {
    customerId: cleanValues.customerId,
    eventType: cleanValues.eventType,
    eventDate: cleanValues.eventDate,
    eventLocation: cleanValues.eventLocation,
    notes: cleanValues.notes === '' ? null : cleanValues.notes,
    services: cleanValues.services.map((row) => ({
      serviceId: row.serviceId,
      agreedPrice: row.agreedPrice === '' ? null : row.agreedPrice,
      quantity: Number(row.quantity),
    })),
  }
}

export function computeEstimatedTotal(serviceRows, servicesCatalog) {
  const catalogById = new Map(
    (Array.isArray(servicesCatalog) ? servicesCatalog : []).map((service) => [
      toId(service?.id),
      service,
    ]),
  )
  let total = 0
  for (const row of normalizeServiceRows(serviceRows)) {
    const serviceId = toId(row.serviceId)
    if (!serviceId) {
      continue
    }
    const quantity = Number(row.quantity)
    if (!Number.isInteger(quantity) || quantity < 1) {
      continue
    }
    const basePrice = toAmount(catalogById.get(serviceId)?.basePrice)
    const price = row.agreedPrice === '' ? basePrice : Number(row.agreedPrice)
    if (price !== null && Number.isFinite(price)) {
      total += Math.round(price * quantity * 100) / 100
    }
  }
  return total
}

export function normalizePayment(raw) {
  const payment = raw ?? {}
  return {
    id: toId(payment.id),
    amount: toAmount(payment.amount),
    paymentType: PAYMENT_TYPES.includes(payment.paymentType) ? payment.paymentType : null,
    paymentMethod: PAYMENT_METHODS.includes(payment.paymentMethod) ? payment.paymentMethod : null,
    paymentStatus: PAYMENT_STATUSES.includes(payment.paymentStatus) ? payment.paymentStatus : null,
    transactionReference: toText(payment.transactionReference),
    paymentDate: toText(payment.paymentDate),
  }
}

export function normalizePaymentSummary(raw) {
  const summary = raw ?? {}
  return {
    bookingTotalAmount: toAmount(summary.bookingTotalAmount),
    totalSuccessfulPayments: toAmount(summary.totalSuccessfulPayments),
    remainingBalance: toAmount(summary.remainingBalance),
    paymentStatus: PAYMENT_SUMMARY_STATUSES.includes(summary.paymentStatus)
      ? summary.paymentStatus
      : null,
  }
}

export function normalizeInvoice(raw) {
  const invoice = raw ?? {}
  return {
    id: toId(invoice.id),
    invoiceNumber: toText(invoice.invoiceNumber),
    status: INVOICE_STATUSES.includes(invoice.status) ? invoice.status : null,
    invoiceDate: toText(invoice.invoiceDate),
    dueDate: toText(invoice.dueDate),
    totalAmount: toAmount(invoice.totalAmount),
    amountPaid: toAmount(invoice.amountPaid),
    balanceDue: toAmount(invoice.balanceDue),
  }
}

export function normalizeAllocation(raw) {
  const allocation = raw ?? {}
  return {
    id: toId(allocation.id),
    itemName: toText(allocation.inventoryItemName),
    allocatedQuantity: toId(allocation.allocatedQuantity),
    returnedQuantity: toId(allocation.returnedQuantity),
    damagedQuantity: toId(allocation.damagedQuantity),
    lostQuantity: toId(allocation.lostQuantity),
    outstandingQuantity: toId(allocation.outstandingQuantity),
    allocationStatus: ALLOCATION_STATUSES.includes(allocation.allocationStatus)
      ? allocation.allocationStatus
      : null,
    allocatedAt: toText(allocation.allocatedAt),
    returnedAt: toText(allocation.returnedAt),
  }
}

export function formatBookingAmount(value) {
  return value === null ? null : formatInr(value)
}

export function formatEventDate(value) {
  if (!value || typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value)) {
    return null
  }
  return formatDate(value)
}

export { formatCount, formatDate, formatDateTime, formatInr }
