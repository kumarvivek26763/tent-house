import { ApiError, apiRequest } from './apiClient'

const ENQUIRIES_PATH = '/api/v1/enquiries'

export async function createEnquiry(payload, { signal } = {}) {
  const data = await apiRequest(ENQUIRIES_PATH, {
    method: 'POST',
    body: payload,
    signal,
  })

  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    data.id === null ||
    data.id === undefined
  ) {
    throw new ApiError('The enquiry response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  return data
}
