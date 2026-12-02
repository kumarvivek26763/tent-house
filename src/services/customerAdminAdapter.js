import { formatCount, formatDate, formatDateTime, formatInr } from './dashboardAdapter.js'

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

export function normalizeCustomer(raw) {
  const customer = raw ?? {}
  return {
    id: toId(customer.id),
    name: toText(customer.name),
    phone: toText(customer.phone),
    email: toText(customer.email),
    address: toText(customer.address),
    createdAt: toText(customer.createdAt),
    updatedAt: toText(customer.updatedAt),
  }
}

export function normalizeCustomerList(raw) {
  return (Array.isArray(raw) ? raw : []).map(normalizeCustomer)
}

// Mirrors the backend CustomerRequest validation (name <=100 required,
// phone <=15 required, email optional <=150, address optional).
export const CUSTOMER_FIELD_LIMITS = Object.freeze({
  name: 100,
  phone: 15,
  email: 150,
})

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateCustomerInput(values) {
  const errors = {}
  const name = values.name?.trim() ?? ''
  const phone = values.phone?.trim() ?? ''
  const email = values.email?.trim() ?? ''

  if (name === '') {
    errors.name = 'required'
  } else if (name.length > CUSTOMER_FIELD_LIMITS.name) {
    errors.name = 'too_long'
  }

  if (phone === '') {
    errors.phone = 'required'
  } else if (phone.length > CUSTOMER_FIELD_LIMITS.phone) {
    errors.phone = 'too_long'
  }

  if (email !== '') {
    if (!EMAIL_PATTERN.test(email)) {
      errors.email = 'invalid_email'
    } else if (email.length > CUSTOMER_FIELD_LIMITS.email) {
      errors.email = 'too_long'
    }
  }

  return { errors, values: { name, phone, email, address: values.address?.trim() ?? '' } }
}

export function buildCustomerPayload(values) {
  return {
    name: values.name,
    phone: values.phone,
    email: values.email === '' ? null : values.email,
    address: values.address === '' ? null : values.address,
  }
}

// Finds other customers that already use the same phone number. The backend
// has no unique constraint on phone, so this is a soft warning only.
export function findDuplicatePhone(values, customers, { excludeId = null } = {}) {
  const phone = values.phone?.trim() ?? ''
  if (phone === '') {
    return null
  }
  return (
    customers.find(
      (customer) => customer.phone === phone && customer.id !== excludeId,
    ) ?? null
  )
}

function searchHaystack(customer) {
  return [customer.name, customer.phone, customer.email, customer.address]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

// Filters operate on the currently loaded list. The backend returns every
// customer in one response (no pagination), so this covers the whole dataset.
export function applyCustomerFilters(customers, { search = '' } = {}) {
  const query = search.trim().toLowerCase()
  if (!query) {
    return [...customers]
  }
  return customers.filter((customer) => searchHaystack(customer).includes(query))
}

export function sortCustomers(customers, { sortBy = 'created-desc' } = {}) {
  const sorted = [...customers]
  if (sortBy === 'name-asc') {
    sorted.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', undefined, { sensitivity: 'base' }))
  } else if (sortBy === 'name-desc') {
    sorted.sort((a, b) => (b.name ?? '').localeCompare(a.name ?? '', undefined, { sensitivity: 'base' }))
  } else if (sortBy === 'created-asc') {
    sorted.sort((a, b) => String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? '')))
  } else {
    sorted.sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
  }
  return sorted
}

export function countNewThisMonth(customers, now = new Date()) {
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  return customers.filter(
    (customer) => typeof customer.createdAt === 'string' && customer.createdAt.startsWith(prefix),
  ).length
}

// Bookings rows are trimmed to the fields shown in the customer drawer.
export function normalizeBookingForCustomer(raw) {
  const booking = raw ?? {}
  return {
    id: toId(booking.id),
    bookingNumber: toText(booking.bookingNumber),
    customerId: toId(booking.customerId),
    eventType: toText(booking.eventType),
    eventDate: toText(booking.eventDate),
    eventLocation: toText(booking.eventLocation),
    status: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(booking.status)
      ? booking.status
      : null,
    totalAmount: booking.totalAmount ?? null,
    createdAt: toText(booking.createdAt),
  }
}

export { formatCount, formatDate, formatDateTime, formatInr }
