import { ApiError, apiRequest } from './apiClient'

const AUTH_PATH = '/api/v1/auth'

export function buildAuthHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function isValidUser(user) {
  return (
    user !== null &&
    typeof user === 'object' &&
    !Array.isArray(user) &&
    typeof user.id !== 'undefined' &&
    typeof user.email === 'string' &&
    Array.isArray(user.roles)
  )
}

function isValidAuthResponse(data) {
  return (
    data !== null &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    typeof data.token === 'string' &&
    data.token !== '' &&
    typeof data.tokenType === 'string' &&
    data.tokenType !== '' &&
    Number.isFinite(Number(data.expiresIn)) &&
    Number(data.expiresIn) > 0 &&
    isValidUser(data.user)
  )
}

export function isAuthFailure(error) {
  return error instanceof ApiError && (error.status === 401 || error.status === 403)
}

export const LOGIN_FAILURE_CODES = {
  invalid_credentials: 'http_401',
  account_disabled: 'http_403',
}

export async function login({ email, password }, { signal } = {}) {
  const data = await apiRequest(`${AUTH_PATH}/login`, {
    method: 'POST',
    body: { email: email.trim().toLowerCase(), password },
    signal,
  })

  if (!isValidAuthResponse(data)) {
    throw new ApiError('The login response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  return {
    token: data.token,
    tokenType: data.tokenType,
    expiresIn: Number(data.expiresIn),
    user: data.user,
  }
}

export async function fetchCurrentUser({ token, signal } = {}) {
  const data = await apiRequest(`${AUTH_PATH}/me`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })

  if (!isValidUser(data)) {
    throw new ApiError('The session response was not valid.', {
      code: 'invalid_response',
      details: data,
    })
  }

  return data
}

export async function logout({ token } = {}) {
  await apiRequest(`${AUTH_PATH}/logout`, {
    method: 'POST',
    headers: buildAuthHeaders(token),
  })
}
