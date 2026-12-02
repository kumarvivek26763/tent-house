import { useState } from 'react'

export default function useImageFallback(src, fallback) {
  const [failedSrc, setFailedSrc] = useState(null)

  return {
    src: failedSrc === src || !src ? fallback : src,
    onError: () => setFailedSrc(src),
  }
}
