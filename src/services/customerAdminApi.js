import { ApiError, apiRequest } from './apiClient'
import { buildAuthHeaders } from './authApi'

const CUSTOMERS_PATH = '/api/v1/customers'

function isValidCustomer(customer) {
  return (
    customer !== null &&
    typeof customer === 'object' &&
    !Array.isArray(customer) &&
    customer.id !== null &&
    customer.id !== undefined &&
    typeof customer.name === 'string' &&
    typeof customer.phone === 'string'
  )
}

function assertCustomer(data, message) {
  if (!isValidCustomer(data)) {
    throw new ApiError(message, { code: 'invalid_response', details: data })
  }
  return data
}

export async function listCustomers({ token, signal } = {}) {
  const data = await apiRequest(CUSTOMERS_PATH, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })

  if (!Array.isArray(data)) {
    throw new ApiError('The customers response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  data.forEach((customer) =>
    assertCustomer(customer, 'A customer in the response was not valid.'),
  )
  return data
}

export async function getCustomer(id, { token, signal } = {}) {
  const customerId = Number(id)
  if (!Number.isInteger(customerId) || customerId <= 0) {
    throw new ApiError('The customer id is not valid.', { code: 'invalid_request' })
  }

  const data = await apiRequest(`${CUSTOMERS_PATH}/${customerId}`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertCustomer(data, 'The customer response was not valid.')
}

export async function createCustomer(payload, { token, signal } = {}) {
  const data = await apiRequest(CUSTOMERS_PATH, {
    method: 'POST',
    headers: buildAuthHeaders(token),
    body: payload,
    signal,
  })
  return assertCustomer(data, 'The created customer response was not valid.')
}

export async function updateCustomer(id, payload, { token, signal } = {}) {
  const customerId = Number(id)
  if (!Number.isInteger(customerId) || customerId <= 0) {
    throw new ApiError('The customer id is not valid.', { code: 'invalid_request' })
  }

  const data = await apiRequest(`${CUSTOMERS_PATH}/${customerId}`, {
    method: 'PUT',
    headers: buildAuthHeaders(token),
    body: payload,
    signal,
  })
  return assertCustomer(data, 'The updated customer response was not valid.')
}
