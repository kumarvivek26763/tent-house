import { useCallback, useEffect, useState } from 'react'
import { fetchPublicServices } from '@/services/servicesApi'
import { adaptPublicServices } from '@/services/serviceAdapter'

const INITIAL_STATE = {
  status: 'loading',
  services: [],
  error: null,
}

export default function useServices() {
  const [state, setState] = useState(INITIAL_STATE)
  const [requestKey, setRequestKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    fetchPublicServices({ signal: controller.signal })
      .then((payload) => {
        if (controller.signal.aborted) return

        const services = adaptPublicServices(payload)

        setState({
          status: services.length > 0 ? 'success' : 'empty',
          services,
          error: null,
        })
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return

        setState({
          status: 'error',
          services: [],
          error,
        })
      })

    return () => controller.abort()
  }, [requestKey])

  const retry = useCallback(() => {
    setState(INITIAL_STATE)
    setRequestKey((current) => current + 1)
  }, [])

  return {
    status: state.status,
    services: state.services,
    error: state.error,
    retry,
  }
}
