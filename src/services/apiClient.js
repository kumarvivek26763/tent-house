const DEFAULT_TIMEOUT_MS = 12000

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

export const API_BASE_URL = (
  configuredBaseUrl || 'http://localhost:8080'
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'request_failed', details = null, cause } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
    this.cause = cause
  }
}

function buildUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

async function readResponseBody(response) {
  if (response.status === 204) return null

  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, headers, signal, timeout = DEFAULT_TIMEOUT_MS } = {},
) {
  const controller = new AbortController()
  let timedOut = false

  const abortFromCaller = () => controller.abort()

  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', abortFromCaller, { once: true })
  }

  const timeoutId = window.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeout)

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  }

  let requestBody

  if (body !== undefined && body !== null) {
    requestHeaders['Content-Type'] =
      requestHeaders['Content-Type'] ?? 'application/json'
    requestBody = typeof body === 'string' ? body : JSON.stringify(body)
  }

  try {
    const response = await fetch(buildUrl(path), {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal: controller.signal,
      credentials: 'omit',
    })

    const data = await readResponseBody(response)

    if (!response.ok) {
      throw new ApiError('The request could not be completed.', {
        status: response.status,
        code: `http_${response.status}`,
        details: data,
      })
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) throw error

    if (signal?.aborted) {
      const abortError = new Error('Request aborted.')
      abortError.name = 'AbortError'
      throw abortError
    }

    if (timedOut) {
      throw new ApiError('The request took too long. Please try again.', {
        code: 'timeout',
        cause: error,
      })
    }

    if (error?.name === 'AbortError') {
      const abortError = new Error('Request aborted.')
      abortError.name = 'AbortError'
      throw abortError
    }

    throw new ApiError('The server could not be reached. Please try again.', {
      code: 'network_error',
      cause: error,
    })
  } finally {
    window.clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}
