import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ADMIN_ALLOWED_ROLES, useAuth } from '@/auth/AuthContext.js'
import { hasAnyRole, isSessionActive } from '@/auth/session.js'
import { ApiError } from '@/services/apiClient.js'
import { LOGIN_FAILURE_CODES } from '@/services/authApi.js'
import { useLanguage } from '@/i18n/useLanguage.js'
import { Button } from '@/components/ui/button.jsx'

const INITIAL_FORM = { email: '', password: '' }

function resolveErrorKey(error) {
  const statusKey = Object.keys(LOGIN_FAILURE_CODES).find(
    (key) => LOGIN_FAILURE_CODES[key] === `http_${error.status}`,
  )
  if (statusKey) {
    return statusKey
  }
  if (error.code === 'network_error' || error.code === 'timeout' || error.code === 'invalid_response') {
    return error.code
  }
  return 'default'
}

export default function AdminLoginPage() {
  const { session, signIn, signOut } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [errorKey, setErrorKey] = useState(null)

  const trustedAdminSession =
    Boolean(session) && isSessionActive(session) && hasAnyRole(session, ADMIN_ALLOWED_ROLES)

  if (trustedAdminSession) {
    return (
      <Navigate
        to={location.state?.from && location.state.from !== '/admin/login' ? location.state.from : '/admin'}
        replace
      />
    )
  }

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorKey(null)
    setSubmitting(true)

    try {
      const storedSession = await signIn(form)

      if (!hasAnyRole(storedSession, ADMIN_ALLOWED_ROLES)) {
        signOut()
        setErrorKey('default')
        return
      }

      const target = location.state?.from ?? '/admin'
      navigate(target, { replace: true })
    } catch (error) {
      setErrorKey(error instanceof ApiError ? resolveErrorKey(error) : 'default')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-md sm:p-8">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {t.admin.brand}
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-foreground">
            {t.admin.login.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.admin.login.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate aria-busy={submitting}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="mb-1 block text-sm font-medium text-foreground"
              >
                {t.admin.login.emailLabel}
              </label>
              <input
                id="admin-login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={updateField}
                disabled={submitting}
                required
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="mb-1 block text-sm font-medium text-foreground"
              >
                {t.admin.login.passwordLabel}
              </label>
              <input
                id="admin-login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={updateField}
                disabled={submitting}
                required
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
              />
            </div>

            {errorKey ? (
              <p
                role="alert"
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {t.admin.login.errors[errorKey] ?? t.admin.login.errors.default}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? t.admin.login.signingIn : t.admin.login.signIn}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
