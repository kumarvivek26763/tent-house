import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/auth/AuthContext.js'
import {
  deleteEnquiry,
  getEnquiry,
  listEnquiries,
  updateEnquiryStatus,
} from '@/services/enquiryAdminApi.js'
import { normalizeEnquiry, normalizeEnquiryList } from '@/services/enquiryAdminAdapter.js'

const LOADING = 'loading'
const READY = 'ready'
const ERROR = 'error'

// Maps a failed request onto a stable error code the UI can translate.
// 401 clears the session (RequireAuth then redirects); 403 stays on-page.
export function toEnquiryErrorCode(error) {
  if (error?.name === 'AbortError') return 'aborted'
  if (error?.code === 'timeout') return 'timeout'
  if (error?.code === 'network_error') return 'network'
  if (error?.code === 'invalid_response') return 'invalid_response'
  if (error?.code === 'invalid_request') return 'invalid_request'
  if (error?.status === 401) return 'unauthorized'
  if (error?.status === 403) return 'forbidden'
  if (error?.status === 404) return 'not_found'
  if (error?.status === 409) return 'invalid_transition'
  if (error?.status === 400) return 'invalid_request'
  return 'default'
}

export function useEnquiries() {
  const { session, unauthorize } = useAuth()
  const sessionRef = useRef(session)

  useEffect(() => {
    sessionRef.current = session
  }, [session])

  const [state, setState] = useState({
    status: LOADING,
    enquiries: [],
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
        enquiries: silent ? current.enquiries : [],
        error: null,
      }))

      try {
        const data = await listEnquiries({
          token: sessionRef.current?.token,
          signal: controller.signal,
        })
        setState({ status: READY, enquiries: normalizeEnquiryList(data), error: null })
      } catch (error) {
        if (toEnquiryErrorCode(error) === 'aborted') {
          return
        }
        if (error?.status === 401) {
          unauthorize()
          return
        }
        setState((current) => ({
          status: ERROR,
          enquiries: current.enquiries,
          error: toEnquiryErrorCode(error),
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

  const fetchEnquiry = useCallback(
    async (id, { signal } = {}) => {
      try {
        const data = await getEnquiry(id, {
          token: sessionRef.current?.token,
          signal,
        })
        return { enquiry: normalizeEnquiry(data), errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { enquiry: null, errorCode: toEnquiryErrorCode(error) }
      }
    },
    [unauthorize],
  )

  const changeStatus = useCallback(
    async (id, nextStatus) => {
      try {
        const data = await updateEnquiryStatus(id, nextStatus, {
          token: sessionRef.current?.token,
        })
        const updated = normalizeEnquiry(data)
        setState((current) => ({
          ...current,
          enquiries: current.enquiries.map((enquiry) =>
            enquiry.id === updated.id ? updated : enquiry,
          ),
        }))
        return { ok: true, enquiry: updated, errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { ok: false, enquiry: null, errorCode: toEnquiryErrorCode(error) }
      }
    },
    [unauthorize],
  )

  const removeEnquiry = useCallback(
    async (id) => {
      try {
        const removedId = await deleteEnquiry(id, {
          token: sessionRef.current?.token,
        })
        setState((current) => ({
          ...current,
          enquiries: current.enquiries.filter((enquiry) => enquiry.id !== removedId),
        }))
        return { ok: true, errorCode: null }
      } catch (error) {
        if (error?.status === 401) {
          unauthorize()
        }
        return { ok: false, errorCode: toEnquiryErrorCode(error) }
      }
    },
    [unauthorize],
  )

  return {
    status: state.status,
    enquiries: state.enquiries,
    error: state.error,
    refresh,
    fetchEnquiry,
    changeStatus,
    removeEnquiry,
  }
}
