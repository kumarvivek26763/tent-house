import { useState } from 'react'
import { SERVICE_IMAGE_FALLBACK } from '@/services/serviceAdapter'

export default function ServiceImage({ src, alt, className, ...props }) {
  const [failed, setFailed] = useState(false)
  const resolvedSrc = failed || !src ? SERVICE_IMAGE_FALLBACK : src

  return (
    <img
      {...props}
      className={className}
      src={resolvedSrc}
      alt={alt}
      onError={() => setFailed(true)}
    />
  )
}
