import { ApiError, apiRequest } from './apiClient'

const GALLERY_PATH = '/api/v1/gallery'
const MAX_PAGE_SIZE = 100

export async function fetchPublishedGallery({ page = 0, size = MAX_PAGE_SIZE, signal } = {}) {
  const query = new URLSearchParams({
    page: String(page),
    size: String(size),
  })
  const data = await apiRequest(`${GALLERY_PATH}?${query.toString()}`, {
    method: 'GET',
    signal,
  })

  if (!Array.isArray(data)) {
    throw new ApiError('The gallery response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  return data
}
