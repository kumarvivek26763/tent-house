import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  fetchCurrentUser,
  isAuthFailure,
  login as loginRequest,
  logout as logoutRequest,
} from '@/services/authApi.js'
import { clearSession, getActiveSession, loadSession, saveSession } from './session.js'
import { AuthContext } from './AuthContext.js'

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => {
    const initialSession = getActiveSession()
    return {
      session: initialSession,
      status: initialSession ? 'checking' : 'ready',
    }
  })

  const sessionRef = useRef(authState.session)

  useEffect(() => {
    if (!sessionRef.current) {
      return undefined
    }

    const controller = new AbortController()

    fetchCurrentUser({ token: sessionRef.current.token, signal: controller.signal }).then(
      (user) => {
        setAuthState((current) =>
          current.session
            ? { session: { ...current.session, user }, status: 'ready' }
            : current,
        )
      },
      (error) => {
        if (isAuthFailure(error)) {
          clearSession()
          setAuthState({ session: null, status: 'ready' })
        } else {
          setAuthState((current) => ({ ...current, status: 'ready' }))
        }
      },
    )

    return () => controller.abort()
  }, [])

  const commitSession = useCallback((session) => {
    sessionRef.current = session
    setAuthState({ session, status: 'ready' })
  }, [])

  const signIn = useCallback(
    async (credentials) => {
      const authResponse = await loginRequest(credentials)
      const storedSession = saveSession(authResponse)
      commitSession(storedSession)
      return storedSession
    },
    [commitSession],
  )

  const signOut = useCallback(() => {
    const storedSession = loadSession()

    if (storedSession?.token) {
      logoutRequest({ token: storedSession.token }).catch(() => {})
    }

    commitSession(null)
  }, [commitSession])

  const unauthorize = useCallback(() => {
    clearSession()
    commitSession(null)
  }, [commitSession])

  const value = useMemo(
    () => ({
      session: authState.session,
      user: authState.session?.user ?? null,
      status: authState.status,
      signIn,
      signOut,
      unauthorize,
    }),
    [authState, signIn, signOut, unauthorize],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
