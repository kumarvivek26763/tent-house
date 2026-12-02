const SESSION_STORAGE_KEY = 'vth.admin.session'

function isValidSession(session) {
  return (
    session !== null &&
    typeof session === 'object' &&
    !Array.isArray(session) &&
    typeof session.token === 'string' &&
    session.token !== '' &&
    typeof session.tokenType === 'string' &&
    Number.isFinite(session.expiresAt) &&
    session.user !== null &&
    typeof session.user === 'object' &&
    !Array.isArray(session.user) &&
    Array.isArray(session.user.roles)
  )
}

export function loadSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null

    const session = JSON.parse(raw)
    return isValidSession(session) ? session : null
  } catch {
    return null
  }
}

export function saveSession({ token, tokenType, expiresIn, user }) {
  const session = {
    token,
    tokenType,
    user,
    expiresAt: Date.now() + Math.max(0, Math.floor(Number(expiresIn || 0))) * 1000,
  }

  window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
  return session
}

export function clearSession() {
  window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
}

export function isSessionActive(session, now = Date.now()) {
  return (
    session !== null &&
    typeof session === 'object' &&
    typeof session.token === 'string' &&
    session.token !== '' &&
    Number.isFinite(session.expiresAt) &&
    session.expiresAt > now
  )
}

export function getActiveSession() {
  const session = loadSession()
  if (!isSessionActive(session)) {
    clearSession()
    return null
  }
  return session
}

export function getSessionUserRoles(session) {
  return Array.isArray(session?.user?.roles) ? session.user.roles : []
}

export function hasAnyRole(session, roles) {
  const activeRoles = getSessionUserRoles(session)
  return roles.some((role) => activeRoles.includes(role))
}
