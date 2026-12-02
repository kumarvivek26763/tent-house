import { ApiError, apiRequest } from './apiClient'
import { buildAuthHeaders } from './authApi'

const ENQUIRIES_PATH = '/api/v1/enquiries'

const ENQUIRY_STATUSES = [
  'PENDING',
  'CONTACTED',
  'QUOTATION_SENT',
  'CONFIRMED',
  'REJECTED',
]

function isValidService(service) {
  return (
    service !== null &&
    typeof service === 'object' &&
    !Array.isArray(service) &&
    service.id !== null &&
    service.id !== undefined
  )
}

function isValidEnquiry(enquiry) {
  return (
    enquiry !== null &&
    typeof enquiry === 'object' &&
    !Array.isArray(enquiry) &&
    enquiry.id !== null &&
    enquiry.id !== undefined &&
    ENQUIRY_STATUSES.includes(enquiry.status) &&
    Array.isArray(enquiry.services) &&
    enquiry.services.every(isValidService)
  )
}

function assertEnquiry(data, message) {
  if (!isValidEnquiry(data)) {
    throw new ApiError(message, { code: 'invalid_response', details: data })
  }
  return data
}

export async function listEnquiries({ token, signal } = {}) {
  const data = await apiRequest(ENQUIRIES_PATH, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })

  if (!Array.isArray(data)) {
    throw new ApiError('The enquiries response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  data.forEach((enquiry) =>
    assertEnquiry(enquiry, 'An enquiry in the response was not valid.'),
  )
  return data
}

export async function getEnquiry(id, { token, signal } = {}) {
  const enquiryId = Number(id)
  if (!Number.isInteger(enquiryId) || enquiryId <= 0) {
    throw new ApiError('The enquiry id is not valid.', { code: 'invalid_request' })
  }

  const data = await apiRequest(`${ENQUIRIES_PATH}/${enquiryId}`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertEnquiry(data, 'The enquiry response was not valid.')
}

export async function updateEnquiryStatus(id, status, { token, signal } = {}) {
  const enquiryId = Number(id)
  if (!Number.isInteger(enquiryId) || enquiryId <= 0) {
    throw new ApiError('The enquiry id is not valid.', { code: 'invalid_request' })
  }
  if (!ENQUIRY_STATUSES.includes(status)) {
    throw new ApiError('The enquiry status is not valid.', { code: 'invalid_request' })
  }

  const data = await apiRequest(`${ENQUIRIES_PATH}/${enquiryId}/status`, {
    method: 'PATCH',
    headers: buildAuthHeaders(token),
    body: { status },
    signal,
  })
  return assertEnquiry(data, 'The enquiry status response was not valid.')
}

export async function deleteEnquiry(id, { token, signal } = {}) {
  const enquiryId = Number(id)
  if (!Number.isInteger(enquiryId) || enquiryId <= 0) {
    throw new ApiError('The enquiry id is not valid.', { code: 'invalid_request' })
  }

  await apiRequest(`${ENQUIRIES_PATH}/${enquiryId}`, {
    method: 'DELETE',
    headers: buildAuthHeaders(token),
    signal,
  })
  return enquiryId
}
