import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

export const ADMIN_ALLOWED_ROLES = ['ROLE_ADMIN', 'ROLE_STAFF']

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
