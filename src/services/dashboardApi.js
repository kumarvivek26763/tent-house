import { ApiError, apiRequest } from './apiClient'
import { buildAuthHeaders } from './authApi'

const DASHBOARD_PATH = '/api/v1/dashboard'

export const REVENUE_PERIODS = ['daily', 'weekly', 'monthly', 'yearly']
export const EXPENSE_PERIODS = ['daily', 'monthly', 'yearly']

function buildRangeQuery({ startDate, endDate } = {}) {
  const params = new URLSearchParams()
  if (startDate) {
    params.set('startDate', startDate)
  }
  if (endDate) {
    params.set('endDate', endDate)
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}

function assertObjectResponse(data, message) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError(message, { code: 'invalid_response', details: data })
  }
  return data
}

function assertListResponse(data, message) {
  if (!Array.isArray(data)) {
    throw new ApiError(message, { code: 'invalid_response', details: data })
  }
  return data
}

export async function getDashboardOverview({ token, signal } = {}) {
  const data = await apiRequest(`${DASHBOARD_PATH}/overview`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertObjectResponse(data, 'The overview response was not valid.')
}

export async function getRevenueAnalytics(
  period,
  { startDate, endDate, token, signal } = {},
) {
  let path
  if (period === 'custom') {
    path = `${DASHBOARD_PATH}/revenue/custom${buildRangeQuery({ startDate, endDate })}`
  } else {
    path = `${DASHBOARD_PATH}/revenue/${period}${buildRangeQuery({ startDate, endDate })}`
  }

  const data = await apiRequest(path, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertObjectResponse(data, 'The revenue response was not valid.')
}

export async function getExpenseAnalytics(
  period,
  { startDate, endDate, token, signal } = {},
) {
  let path
  if (period === 'custom') {
    path = `${DASHBOARD_PATH}/expenses/custom${buildRangeQuery({ startDate, endDate })}`
  } else {
    path = `${DASHBOARD_PATH}/expenses/${period}${buildRangeQuery({ startDate, endDate })}`
  }

  const data = await apiRequest(path, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertObjectResponse(data, 'The expense response was not valid.')
}

export async function getExpenseCategoryBreakdown(
  { startDate, endDate, token, signal } = {},
) {
  const data = await apiRequest(
    `${DASHBOARD_PATH}/expenses/by-category${buildRangeQuery({ startDate, endDate })}`,
    {
      method: 'GET',
      headers: buildAuthHeaders(token),
      signal,
    },
  )
  return assertListResponse(data, 'The expense category response was not valid.')
}

export async function getProfitLossSummary(
  { startDate, endDate, token, signal } = {},
) {
  const data = await apiRequest(
    `${DASHBOARD_PATH}/profit-loss${buildRangeQuery({ startDate, endDate })}`,
    {
      method: 'GET',
      headers: buildAuthHeaders(token),
      signal,
    },
  )
  return assertObjectResponse(data, 'The profit/loss response was not valid.')
}

export async function getBookingAnalytics({ token, signal } = {}) {
  const data = await apiRequest(`${DASHBOARD_PATH}/bookings/summary`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertObjectResponse(data, 'The booking analytics response was not valid.')
}

export async function getBookingMonthly(
  { startDate, endDate, token, signal } = {},
) {
  const data = await apiRequest(
    `${DASHBOARD_PATH}/bookings/monthly${buildRangeQuery({ startDate, endDate })}`,
    {
      method: 'GET',
      headers: buildAuthHeaders(token),
      signal,
    },
  )
  return assertListResponse(data, 'The booking monthly response was not valid.')
}

export async function getBookingStatusCounts({ token, signal } = {}) {
  const data = await apiRequest(`${DASHBOARD_PATH}/bookings/status`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertListResponse(data, 'The booking status response was not valid.')
}

export async function getUpcomingBookings({ limit = 10, token, signal } = {}) {
  const data = await apiRequest(
    `${DASHBOARD_PATH}/bookings/upcoming?limit=${Math.trunc(Math.max(1, limit))}`,
    {
      method: 'GET',
      headers: buildAuthHeaders(token),
      signal,
    },
  )
  return assertListResponse(data, 'The upcoming bookings response was not valid.')
}

export async function getCustomerAnalytics({ token, signal } = {}) {
  const data = await apiRequest(`${DASHBOARD_PATH}/customers/summary`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertObjectResponse(data, 'The customer analytics response was not valid.')
}

export async function getRecentCustomers({ limit = 10, token, signal } = {}) {
  const data = await apiRequest(
    `${DASHBOARD_PATH}/customers/recent?limit=${Math.trunc(Math.max(1, limit))}`,
    {
      method: 'GET',
      headers: buildAuthHeaders(token),
      signal,
    },
  )
  return assertListResponse(data, 'The recent customers response was not valid.')
}

export async function getInventoryAnalytics({ token, signal } = {}) {
  const data = await apiRequest(`${DASHBOARD_PATH}/inventory/summary`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertObjectResponse(data, 'The inventory analytics response was not valid.')
}

export async function getLowStockItems({ token, signal } = {}) {
  const data = await apiRequest(`${DASHBOARD_PATH}/inventory/low-stock`, {
    method: 'GET',
    headers: buildAuthHeaders(token),
    signal,
  })
  return assertListResponse(data, 'The low stock response was not valid.')
}

export async function getRecentActivity({ limit = 20, token, signal } = {}) {
  const data = await apiRequest(
    `${DASHBOARD_PATH}/recent-activity?limit=${Math.trunc(Math.max(1, limit))}`,
    {
      method: 'GET',
      headers: buildAuthHeaders(token),
      signal,
    },
  )
  return assertListResponse(data, 'The recent activity response was not valid.')
}
