import { Link, NavLink, Outlet } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext.js'
import { getSessionUserRoles } from '@/auth/session.js'
import { useLanguage } from '@/i18n/useLanguage.js'
import { Button } from '@/components/ui/button.jsx'

function roleLabel(role) {
  if (role === 'ROLE_ADMIN') return 'admin'
  if (role === 'ROLE_STAFF') return 'staff'
  return role
}

const NAV_LINK_CLASS =
  'rounded-lg px-2.5 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export default function AdminLayout() {
  const { session, user, signOut } = useAuth()
  const { t } = useLanguage()
  const roles = getSessionUserRoles(session)

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/admin"
            className="rounded-md text-sm font-semibold tracking-wide text-foreground hover:text-primary focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t.admin.layout.brand}
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <nav aria-label={t.admin.layout.navAria} className="flex items-center gap-0.5 sm:gap-1">
              <NavLink to="/admin" end className={NAV_LINK_CLASS}>
                {t.admin.layout.nav.dashboard}
              </NavLink>
              <NavLink to="/admin/enquiries" end className={NAV_LINK_CLASS}>
                {t.admin.layout.nav.enquiries}
              </NavLink>
              <NavLink to="/admin/customers" end className={NAV_LINK_CLASS}>
                {t.admin.layout.nav.customers}
              </NavLink>
              <NavLink to="/admin/bookings" end className={NAV_LINK_CLASS}>
                {t.admin.layout.nav.bookings}
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium text-foreground">{user?.name ?? user?.email}</p>
              <p className="text-xs text-muted-foreground">
                {roles.map(roleLabel).join(' · ')}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut aria-hidden="true" />
              {t.admin.layout.signOut}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 grow px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border py-4">
        <p className="mx-auto w-full max-w-6xl px-4 text-xs text-muted-foreground sm:px-6">
          {t.admin.layout.footer}
        </p>
      </footer>
    </div>
  )
}
