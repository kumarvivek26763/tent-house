import { useCallback, useEffect, useState } from 'react'
import { fetchPublishedGallery } from '@/services/galleryApi'
import { adaptPublicGallery } from '@/services/galleryAdapter'

const INITIAL_STATE = {
  status: 'loading',
  images: [],
  error: null,
}

export default function useGallery() {
  const [state, setState] = useState(INITIAL_STATE)
  const [requestKey, setRequestKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    fetchPublishedGallery({ signal: controller.signal })
      .then((payload) => {
        if (controller.signal.aborted) return

        const images = adaptPublicGallery(payload)

        setState({
          status: images.length > 0 ? 'success' : 'empty',
          images,
          error: null,
        })
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return

        setState({
          status: 'error',
          images: [],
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
    images: state.images,
    error: state.error,
    retry,
  }
}
