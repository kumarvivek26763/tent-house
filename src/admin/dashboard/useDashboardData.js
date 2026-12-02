import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { ApiError } from '@/services/apiClient.js'
import {
  getBookingAnalytics,
  getBookingMonthly,
  getBookingStatusCounts,
  getCustomerAnalytics,
  getDashboardOverview,
  getExpenseAnalytics,
  getExpenseCategoryBreakdown,
  getInventoryAnalytics,
  getLowStockItems,
  getProfitLossSummary,
  getRecentActivity,
  getRecentCustomers,
  getRevenueAnalytics,
  getUpcomingBookings,
} from '@/services/dashboardApi.js'
import { useAuth } from '@/auth/AuthContext.js'
import {
  startOfMonthIso,
  startOfWeekIso,
  startOfYearIso,
  todayIso,
} from '@/services/dashboardAdapter.js'

export const RANGE_KEYS = ['all', 'week', 'month', 'year', 'custom']

export const REVENUE_GRANULARITIES = ['daily', 'weekly', 'monthly', 'yearly']
export const EXPENSE_GRANULARITIES = ['daily', 'monthly', 'yearly']

const ALL_TIME_KEYS = [
  'overview',
  'bookings',
  'bookingStatus',
  'upcomingBookings',
  'recentCustomers',
  'customers',
  'inventory',
  'lowStock',
  'activity',
]

const RANGE_KEYS_LIST = [
  'revenue',
  'expenses',
  'profitLoss',
  'bookingMonthly',
  'expenseCategories',
]

function entryReducer(state, action) {
  switch (action.type) {
    case 'start':
      return { ...state, [action.key]: { status: 'loading', data: null, error: null } }
    case 'success':
      return { ...state, [action.key]: { status: 'ready', data: action.data, error: null } }
    case 'failure':
      return { ...state, [action.key]: { status: 'error', data: null, error: action.error } }
    default:
      return state
  }
}

const RANGE_FETCH_KEYS = ['revenue', 'expenses', 'profitLoss', 'bookingMonthly', 'expenseCategories']

function shouldFetch(key, range) {
  if (RANGE_FETCH_KEYS.includes(key) && range.rangeKey === 'custom') {
    return Boolean(range.startDate && range.endDate)
  }
  return true
}

function resolveRangeDates(rangeKey) {
  switch (rangeKey) {
    case 'week':
      return { startDate: startOfWeekIso(), endDate: todayIso() }
    case 'month':
      return { startDate: startOfMonthIso(), endDate: todayIso() }
    case 'year':
      return { startDate: startOfYearIso(), endDate: todayIso() }
    default:
      return { startDate: null, endDate: null }
  }
}

function requestFor(key, settings) {
  const { token, signal, range } = settings
  const withRange = { ...settings, ...range }
  switch (key) {
    case 'overview':
      return getDashboardOverview({ token, signal })
    case 'bookings':
      return getBookingAnalytics({ token, signal })
    case 'bookingStatus':
      return getBookingStatusCounts({ token, signal })
    case 'upcomingBookings':
      return getUpcomingBookings({ token, signal, limit: 10 })
    case 'recentCustomers':
      return getRecentCustomers({ token, signal, limit: 10 })
    case 'customers':
      return getCustomerAnalytics({ token, signal })
    case 'inventory':
      return getInventoryAnalytics({ token, signal })
    case 'lowStock':
      return getLowStockItems({ token, signal })
    case 'activity':
      return getRecentActivity({ token, signal, limit: 20 })
    case 'revenue':
      return getRevenueAnalytics(
        range.rangeKey === 'custom' ? 'custom' : settings.revenuePeriod,
        withRange,
      )
    case 'expenses':
      return getExpenseAnalytics(
        range.rangeKey === 'custom' ? 'custom' : settings.expensePeriod,
        withRange,
      )
    case 'expenseCategories':
      return getExpenseCategoryBreakdown(withRange)
    case 'profitLoss':
      return getProfitLossSummary(withRange)
    case 'bookingMonthly':
      return getBookingMonthly(withRange)
    default:
      return null
  }
}

export function useDashboardData({ rangeKey, customRange }) {
  const { session, unauthorize } = useAuth()
  const [entries, dispatch] = useReducer(entryReducer, {})

  const [revenuePeriod, setRevenuePeriod] = useState('monthly')
  const [expensePeriod, setExpensePeriod] = useState('monthly')

  const controllersRef = useRef({})
  const unauthorizeRef = useRef(unauthorize)

  useEffect(() => {
    unauthorizeRef.current = unauthorize
  }, [unauthorize])

  const range = useMemo(() => {
    if (rangeKey === 'custom') {
      return {
        rangeKey,
        startDate: customRange?.startDate || null,
        endDate: customRange?.endDate || null,
      }
    }
    return { rangeKey, ...resolveRangeDates(rangeKey) }
  }, [rangeKey, customRange])

  const loadKeys = useCallback(
    (keys) => {
      const token = session?.token ?? null

      keys.forEach((key) => {
        if (!shouldFetch(key, range)) {
          return
        }

        controllersRef.current[key]?.abort()

        const controller = new AbortController()
        controllersRef.current[key] = controller

        dispatch({ type: 'start', key })

        const request = requestFor(key, {
          token,
          signal: controller.signal,
          range,
          revenuePeriod,
          expensePeriod,
        })

        if (!request) {
          return
        }

        request.then(
          (data) => {
            if (controller.signal.aborted) {
              return
            }
            dispatch({ type: 'success', key, data })
          },
          (error) => {
            if (controller.signal.aborted || error?.name === 'AbortError') {
              return
            }
            if (error instanceof ApiError && error.status === 401) {
              unauthorizeRef.current()
              return
            }
            dispatch({ type: 'failure', key, error })
          },
        )
      })
    },
    [session?.token, range, revenuePeriod, expensePeriod],
  )

  useEffect(() => {
    loadKeys(ALL_TIME_KEYS)
    loadKeys(RANGE_KEYS_LIST)

    const controllers = controllersRef.current
    return () => {
      Object.values(controllers).forEach((controller) => controller.abort())
    }
  }, [loadKeys])

  const refresh = useCallback(() => {
    loadKeys(ALL_TIME_KEYS)
    loadKeys(RANGE_KEYS_LIST)
  }, [loadKeys])

  const entry = useCallback(
    (key) => entries[key] ?? { status: 'loading', data: null, error: null },
    [entries],
  )

  return {
    entry,
    refresh,
    range,
    revenuePeriod,
    expensePeriod,
    setRevenuePeriod,
    setExpensePeriod,
  }
}
