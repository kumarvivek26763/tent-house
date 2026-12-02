import { ApiError, apiRequest } from './apiClient'

const SERVICES_PATH = '/api/v1/services'

export async function fetchPublicServices({ signal } = {}) {
  const data = await apiRequest(SERVICES_PATH, { method: 'GET', signal })

  if (!Array.isArray(data)) {
    throw new ApiError('The services response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  return data
}

export async function fetchPublicServiceById(id, { signal } = {}) {
  if (id === undefined || id === null || id === '') {
    throw new ApiError('A service id is required.', {
      code: 'invalid_request',
    })
  }

  const data = await apiRequest(
    `${SERVICES_PATH}/${encodeURIComponent(String(id))}`,
    { method: 'GET', signal },
  )

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError('The service response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  return data
}
