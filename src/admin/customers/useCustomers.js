import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/auth/AuthContext.js'
import {
  createCustomer as createCustomerRequest,
  getCustomer,
  listCustomers,
  updateCustomer as updateCustomerRequest,
} from '@/services/customerAdminApi.js'
import { normalizeCustomer, normalizeCustomerList } from '@/services/customerAdminAdapter.js'

const LOADING = 'loading'
const READY = 'ready'
const ERROR = 'error'

// Maps a failed request onto a stable error code the UI can translate.
// 401 clears the session (RequireAuth then redirects); 403 stays on-page.
export function toCustomerErrorCode(error) {
  if (error?.name === 'AbortError') return 'aborted'
  if (error?.code === 'timeout') return 'timeout'
  if (error?.code === 'network_error') return 'network'
  if (error?.code === 'invalid_response') return 'invalid_response'
  if (error?.code === 'invalid_request') return 'invalid_request'
  if (error?.status === 401) return 'unauthorized'
  if (error?.status === 403) return 'forbidden'
  if (error?.status === 404) return 'not_found'
  if (error?.status === 400) return 'invalid_request'
  return 'default'
}

export function useCustomers() {
  const { session, unauthorize } = useAuth()
  const sessionRef = useRef(session)

  useEffect(() => {
    sessionRef.current = session
  }, [session])

  const [state, setState] = useState({
    status: LOADING,
    customers: [],
    error: null,
  })

  const loadAbortRef = useRef(null)

  const load = useCallback(
    async ({ silent = false } = {}) => {
      loadAbortRef.current?.abort()
      const controller = new AbortController()
      loadAbortRef.current = controller

      setState((current) => ({
        status: LOADING,
        customers: silent ? current.customers : [],
        error: null,
      }))

      try {
        const data = await listCustomers({
          token: sessionRef.current?.token,
          signal: controller.signal,
        })
        setState({ status: READY, customers: normalizeCustomerList(data), error: null })
      } catch (error) {
        if (toCustomerErrorCode(error) === 'aborted') {
          return
        }
        if (error?.status === 401) {
          unauthorize()
          return
        }
        setState((current) => ({
          status: ERROR,
          customers: current.customers,
          error: toCustomerErrorCode(error),
        }))
      }
    },
    [unauthorize],
  )

  useEffect(() => {
    load()
    return () => loadAbortRef.current?.abort()
  }, [load])

  const refresh = useCallback(() => {
    load({ silent: true })
  }, [load])

  const fetchCustomer = useCallback(
    async (id, { signal } = {}) => {
      try {
        const data = await getCustomer(id, {
          token: sessionRef.current?.token,
          signal,
        })
        return { customer: normalizeCustomer(data), errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { customer: null, errorCode: toCustomerErrorCode(error) }
      }
    },
    [unauthorize],
  )

  const saveCustomer = useCallback(
    async ({ id = null, values }) => {
      try {
        const data = id
          ? await updateCustomerRequest(id, values, { token: sessionRef.current?.token })
          : await createCustomerRequest(values, { token: sessionRef.current?.token })
        const saved = normalizeCustomer(data)
        setState((current) => ({
          ...current,
          customers: id
            ? current.customers.map((customer) => (customer.id === saved.id ? saved : customer))
            : [saved, ...current.customers],
        }))
        return { ok: true, customer: saved, errorCode: null, fieldErrors: {} }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        const fieldErrors = {}
        if (error?.status === 400 && error.details && typeof error.details === 'object') {
          const serverFields = error.details.fieldErrors
          if (serverFields && typeof serverFields === 'object') {
            for (const field of Object.keys(serverFields)) {
              fieldErrors[field] = 'server'
            }
          }
        }
        return {
          ok: false,
          customer: null,
          errorCode: toCustomerErrorCode(error),
          fieldErrors,
        }
      }
    },
    [unauthorize],
  )

  return {
    status: state.status,
    customers: state.customers,
    error: state.error,
    refresh,
    fetchCustomer,
    saveCustomer,
  }
}
