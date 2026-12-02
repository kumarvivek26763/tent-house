import { ApiError, apiRequest } from './apiClient'
import { buildAuthHeaders } from './authApi'

const BOOKINGS_PATH = '/api/v1/bookings'
const PAYMENTS_PATH = '/api/v1/payments'
const INVOICES_PATH = '/api/v1/invoices'
const INVENTORY_PATH = '/api/v1/inventory'

const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']

function isValidBooking(booking) {
  return (
    booking !== null &&
    typeof booking === 'object' &&
    !Array.isArray(booking) &&
    booking.id !== null &&
    booking.id !== undefined &&
    BOOKING_STATUSES.includes(booking.status) &&
    Array.isArray(booking.services) &&
    booking.services.every(
      (service) =>
        service !== null &&
        typeof service === 'object' &&
        !Array.isArray(service) &&
        service.id !== null &&
        service.id !== undefined,
    )
  )
}

function assertBooking(data, message) {
  if (!isValidBooking(data)) {
    throw new ApiError(message, { code: 'invalid_response', details: data })
  }
  return data
}

function requireId(id, label) {
  const parsed = Number(id)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new ApiError(`The ${label} id is not valid.`, { code: 'invalid_request' })
  }
  return parsed
}

export async function listBookings({ token, signal } = {}) {
  const data = await apiRequest(BOOKINGS_PATH, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })

  if (!Array.isArray(data)) {
    throw new ApiError('The bookings response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  data.forEach((booking) =>
    assertBooking(booking, 'A booking in the response was not valid.'),
  )
  return data
}

export async function getBooking(id, { token, signal } = {}) {
  const bookingId = requireId(id, 'booking')

  const data = await apiRequest(`${BOOKINGS_PATH}/${bookingId}`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertBooking(data, 'The booking response was not valid.')
}

export async function getBookingByNumber(bookingNumber, { token, signal } = {}) {
  if (typeof bookingNumber !== 'string' || bookingNumber.trim() === '') {
    throw new ApiError('The booking number is not valid.', { code: 'invalid_request' })
  }

  const data = await apiRequest(
    `${BOOKINGS_PATH}/number/${encodeURIComponent(bookingNumber.trim())}`,
    { method: 'GET', headers: buildAuthHeaders(token), signal },
  )
  return assertBooking(data, 'The booking response was not valid.')
}

export async function createBooking(payload, { token, signal } = {}) {
  const data = await apiRequest(BOOKINGS_PATH, {
    method: 'POST',
    headers: buildAuthHeaders(token),
    body: payload,
    signal,
  })
  return assertBooking(data, 'The created booking response was not valid.')
}

export async function createBookingFromEnquiry(enquiryId, payload, { token, signal } = {}) {
  const enquiryKey = requireId(enquiryId, 'enquiry')

  const data = await apiRequest(`${BOOKINGS_PATH}/from-enquiry/${enquiryKey}`, {
    method: 'POST',
    headers: buildAuthHeaders(token),
    body: payload ?? {},
    signal,
  })
  return assertBooking(data, 'The created booking response was not valid.')
}

export async function updateBooking(id, payload, { token, signal } = {}) {
  const bookingId = requireId(id, 'booking')

  const data = await apiRequest(`${BOOKINGS_PATH}/${bookingId}`, {
    method: 'PUT',
    headers: buildAuthHeaders(token),
    body: payload,
    signal,
  })
  return assertBooking(data, 'The updated booking response was not valid.')
}

export async function updateBookingStatus(id, status, { token, signal } = {}) {
  const bookingId = requireId(id, 'booking')
  if (!BOOKING_STATUSES.includes(status)) {
    throw new ApiError('The booking status is not valid.', { code: 'invalid_request' })
  }

  const data = await apiRequest(`${BOOKINGS_PATH}/${bookingId}/status`, {
    method: 'PATCH',
    headers: buildAuthHeaders(token),
    body: { status },
    signal,
  })
  return assertBooking(data, 'The booking status response was not valid.')
}

export async function cancelBooking(id, { token, signal } = {}) {
  const bookingId = requireId(id, 'booking')

  const data = await apiRequest(`${BOOKINGS_PATH}/${bookingId}/cancel`, {
    method: 'PATCH',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertBooking(data, 'The cancelled booking response was not valid.')
}

export async function completeBooking(id, { token, signal } = {}) {
  const bookingId = requireId(id, 'booking')

  const data = await apiRequest(`${BOOKINGS_PATH}/${bookingId}/complete`, {
    method: 'PATCH',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertBooking(data, 'The completed booking response was not valid.')
}

export async function listPaymentsForBooking(bookingId, { token, signal } = {}) {
  const bookingKey = requireId(bookingId, 'booking')

  const data = await apiRequest(`${PAYMENTS_PATH}/booking/${bookingKey}`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })

  if (!Array.isArray(data)) {
    throw new ApiError('The payments response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }
  return data
}

export async function getPaymentSummaryForBooking(bookingId, { token, signal } = {}) {
  const bookingKey = requireId(bookingId, 'booking')

  const data = await apiRequest(`${PAYMENTS_PATH}/booking/${bookingKey}/summary`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError('The payment summary response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }
  return data
}

export async function listInvoicesForBooking(bookingId, { token, signal } = {}) {
  const bookingKey = requireId(bookingId, 'booking')

  const data = await apiRequest(`${INVOICES_PATH}/booking/${bookingKey}`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })

  // Verified contract: this endpoint returns a single invoice object (a
  // booking has at most one invoice), while payments and allocations return
  // arrays. Normalize both shapes into an array for the UI.
  const asArray = Array.isArray(data) ? data : data === null || data === undefined ? [] : [data]
  asArray.forEach((invoice) => {
    if (
      invoice === null ||
      typeof invoice !== 'object' ||
      Array.isArray(invoice) ||
      invoice.id === null ||
      invoice.id === undefined
    ) {
      throw new ApiError('An invoice in the response was not valid.', {
        code: 'invalid_response',
        details: invoice,
      })
    }
  })
  return asArray
}

export async function listAllocationsForBooking(bookingId, { token, signal } = {}) {
  const bookingKey = requireId(bookingId, 'booking')

  const data = await apiRequest(`${INVENTORY_PATH}/allocations/booking/${bookingKey}`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })

  if (!Array.isArray(data)) {
    throw new ApiError('The inventory allocations response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }
  return data
}
