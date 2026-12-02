import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/auth/AuthContext.js'
import {
  cancelBooking,
  completeBooking,
  createBooking,
  createBookingFromEnquiry,
  getBooking,
  getPaymentSummaryForBooking,
  listAllocationsForBooking,
  listBookings,
  listInvoicesForBooking,
  listPaymentsForBooking,
  updateBooking,
  updateBookingStatus,
} from '@/services/bookingAdminApi.js'
import {
  normalizeAllocation,
  normalizeBooking,
  normalizeBookingList,
  normalizeInvoice,
  normalizePayment,
  normalizePaymentSummary,
} from '@/services/bookingAdminAdapter.js'

const LOADING = 'loading'
const READY = 'ready'
const ERROR = 'error'

// Maps a failed request onto a stable error code the UI can translate.
// 401 clears the session (RequireAuth then redirects); 403 stays on-page.
export function toBookingErrorCode(error) {
  if (error?.name === 'AbortError') return 'aborted'
  if (error?.code === 'timeout') return 'timeout'
  if (error?.code === 'network_error') return 'network'
  if (error?.code === 'invalid_response') return 'invalid_response'
  if (error?.code === 'invalid_request') return 'invalid_request'
  if (error?.status === 401) return 'unauthorized'
  if (error?.status === 403) return 'forbidden'
  if (error?.status === 404) return 'not_found'
  if (error?.status === 409) return 'conflict'
  if (error?.status === 400) return 'invalid_request'
  return 'default'
}

export function useBookings() {
  const { session, unauthorize } = useAuth()
  const sessionRef = useRef(session)

  useEffect(() => {
    sessionRef.current = session
  }, [session])

  const [state, setState] = useState({
    status: LOADING,
    bookings: [],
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
        bookings: silent ? current.bookings : [],
        error: null,
      }))

      try {
        const data = await listBookings({
          token: sessionRef.current?.token,
          signal: controller.signal,
        })
        setState({ status: READY, bookings: normalizeBookingList(data), error: null })
      } catch (error) {
        if (toBookingErrorCode(error) === 'aborted') {
          return
        }
        if (error?.status === 401) {
          unauthorize()
          return
        }
        setState((current) => ({
          status: ERROR,
          bookings: current.bookings,
          error: toBookingErrorCode(error),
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
    if (loadAbortRef.current) {
      load({ silent: true })
    } else {
      load()
    }
  }, [load])

  const fetchBooking = useCallback(
    async (id, { signal } = {}) => {
      try {
        const data = await getBooking(id, {
          token: sessionRef.current?.token,
          signal,
        })
        return { booking: normalizeBooking(data), errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { booking: null, errorCode: toBookingErrorCode(error) }
      }
    },
    [unauthorize],
  )

  const fetchBookingRelated = useCallback(
    async (id, { signal } = {}) => {
      const token = sessionRef.current?.token
      const [payments, paymentSummary, invoices, allocations] = await Promise.allSettled([
        listPaymentsForBooking(id, { token, signal }),
        getPaymentSummaryForBooking(id, { token, signal }),
        listInvoicesForBooking(id, { token, signal }),
        listAllocationsForBooking(id, { token, signal }),
      ])

      const value = (settled) => (settled.status === 'fulfilled' ? settled.value : null)

      const paymentsList = value(payments)
      const invoicesList = value(invoices)
      const allocationsList = value(allocations)

      return {
        payments: (Array.isArray(paymentsList) ? paymentsList : []).map(normalizePayment),
        paymentsFailed: paymentsList === null,
        paymentSummary:
          paymentSummary.status === 'fulfilled'
            ? normalizePaymentSummary(paymentSummary.value)
            : null,
        invoices: (Array.isArray(invoicesList) ? invoicesList : []).map(normalizeInvoice),
        invoicesFailed: invoicesList === null,
        allocations: (Array.isArray(allocationsList) ? allocationsList : []).map(
          normalizeAllocation,
        ),
        allocationsFailed: allocationsList === null,
      }
    },
    [],
  )

  function replaceBookingInState(updated) {
    setState((current) => ({
      ...current,
      bookings: current.bookings.some((booking) => booking.id === updated.id)
        ? current.bookings.map((booking) => (booking.id === updated.id ? updated : booking))
        : [updated, ...current.bookings],
    }))
  }

  const saveBooking = useCallback(
    async ({ id, payload }) => {
      try {
        const data = id
          ? await updateBooking(id, payload, { token: sessionRef.current?.token })
          : await createBooking(payload, { token: sessionRef.current?.token })
        const saved = normalizeBooking(data)
        replaceBookingInState(saved)
        return { ok: true, booking: saved, errorCode: null, serverMessage: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return {
          ok: false,
          booking: null,
          errorCode: toBookingErrorCode(error),
          serverMessage:
            typeof error?.details?.message === 'string' ? error.details.message : null,
        }
      }
    },
    [unauthorize],
  )

  const changeStatus = useCallback(
    async (id, nextStatus) => {
      try {
        const data = await updateBookingStatus(id, nextStatus, {
          token: sessionRef.current?.token,
        })
        const updated = normalizeBooking(data)
        replaceBookingInState(updated)
        return { ok: true, booking: updated, errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { ok: false, booking: null, errorCode: toBookingErrorCode(error) }
      }
    },
    [unauthorize],
  )

  const cancel = useCallback(
    async (id) => {
      try {
        const data = await cancelBooking(id, { token: sessionRef.current?.token })
        const updated = normalizeBooking(data)
        replaceBookingInState(updated)
        return { ok: true, booking: updated, errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { ok: false, booking: null, errorCode: toBookingErrorCode(error) }
      }
    },
    [unauthorize],
  )

  const complete = useCallback(
    async (id) => {
      try {
        const data = await completeBooking(id, { token: sessionRef.current?.token })
        const updated = normalizeBooking(data)
        replaceBookingInState(updated)
        return { ok: true, booking: updated, errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { ok: false, booking: null, errorCode: toBookingErrorCode(error) }
      }
    },
    [unauthorize],
  )

  const convertEnquiry = useCallback(
    async (enquiryId, payload) => {
      try {
        const data = await createBookingFromEnquiry(enquiryId, payload, {
          token: sessionRef.current?.token,
        })
        const saved = normalizeBooking(data)
        replaceBookingInState(saved)
        return { ok: true, booking: saved, errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { ok: false, booking: null, errorCode: toBookingErrorCode(error) }
      }
    },
    [unauthorize],
  )

  return {
    status: state.status,
    bookings: state.bookings,
    error: state.error,
    load,
    refresh,
    fetchBooking,
    fetchBookingRelated,
    saveBooking,
    changeStatus,
    cancel,
    complete,
    convertEnquiry,
  }
}
