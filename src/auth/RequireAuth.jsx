import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ADMIN_ALLOWED_ROLES, useAuth } from './AuthContext.js'
import { hasAnyRole, isSessionActive } from './session.js'

export function RequireAuth({ children }) {
  const { session, status, unauthorize } = useAuth()
  const location = useLocation()
  const trusted = Boolean(session) && isSessionActive(session)

  useEffect(() => {
    if (status !== 'ready') {
      return
    }
    if (!isSessionActive(session) || !hasAnyRole(session, ADMIN_ALLOWED_ROLES)) {
      unauthorize()
    }
  }, [session, status, unauthorize])

  if (status === 'checking') {
    return null
  }

  if (!trusted || !hasAnyRole(session, ADMIN_ALLOWED_ROLES)) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }

  return children
}
