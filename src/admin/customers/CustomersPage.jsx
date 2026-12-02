import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, RefreshCw, UserRoundPlus } from 'lucide-react'
import { useLanguage } from '@/i18n/useLanguage.js'
import { useAuth } from '@/auth/AuthContext.js'
import { hasAnyRole } from '@/auth/session.js'
import {
  applyCustomerFilters,
  countNewThisMonth,
  sortCustomers,
} from '@/services/customerAdminAdapter.js'
import { useCustomers } from './useCustomers.js'
import CustomerTable from './CustomerTable.jsx'
import CustomerFilters from './CustomerFilters.jsx'
import CustomerDetails from './CustomerDetails.jsx'
import CustomerForm from './CustomerForm.jsx'

const ADMIN_ROLE = 'ROLE_ADMIN'
const DEFAULT_FILTERS = { search: '', sortBy: 'created-desc' }

function SummaryCard({ label, value, hero = false }) {
  return (
    <article
      className={`rounded-xl border bg-card p-4 ${hero ? 'border-gold-500/40' : 'border-border'}`}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={`mt-0.5 text-2xl leading-tight tabular-nums text-foreground ${
          hero ? 'font-display text-3xl text-gold-400' : 'font-semibold'
        }`}
      >
        {value}
      </p>
    </article>
  )
}

function LoadingRows() {
  return (
    <div className="space-y-2.5" aria-busy="true">
      {[0, 1, 2, 3, 4].map((row) => (
        <div
          key={row}
          className="h-12 rounded-xl border border-border bg-card motion-safe:animate-pulse"
          style={{ opacity: 1 - row * 0.12 }}
        />
      ))}
    </div>
  )
}

export default function CustomersPage() {
  const { t } = useLanguage()
  const { session, unauthorize } = useAuth()
  const isAdmin = hasAnyRole(session, [ADMIN_ROLE])
  const token = session?.token ?? null

  const { status, customers, error, refresh, fetchCustomer, saveCustomer } = useCustomers()

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [selectedId, setSelectedId] = useState(null)
  const [formState, setFormState] = useState(null) // {mode:'create'} | {mode:'edit', customerId}
  const [notice, setNotice] = useState(null)

  const noticeTimerRef = useRef(null)
  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current)
      }
    }
  }, [])

  const showNotice = (kind, text) => {
    setNotice({ kind, text })
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current)
    }
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 6000)
  }

  const labels = t.admin.customers
  const visibleCustomers = useMemo(
    () => sortCustomers(applyCustomerFilters(customers, filters), filters),
    [customers, filters],
  )
  const newThisMonth = useMemo(
    () => (status === 'ready' ? countNewThisMonth(customers) : 0),
    [customers, status],
  )
  const withEmail = useMemo(
    () => (status === 'ready' ? customers.filter((customer) => customer.email).length : 0),
    [customers, status],
  )
  const withAddress = useMemo(
    () => (status === 'ready' ? customers.filter((customer) => customer.address).length : 0),
    [customers, status],
  )

  const selectedCustomer = useMemo(
    () => customers.find((customer) => customer.id === selectedId) ?? null,
    [customers, selectedId],
  )
  const editCustomer = useMemo(
    () =>
      formState?.mode === 'edit'
        ? customers.find((customer) => customer.id === formState.customerId) ?? null
        : null,
    [customers, formState],
  )

  function handleSave({ id, values }) {
    return saveCustomer({ id, values })
  }

  function handleFormClose({ saved }) {
    const mode = formState?.mode
    setFormState(null)
    if (saved) {
      showNotice(
        'success',
        mode === 'edit' ? labels.messages.updated : labels.messages.created,
      )
    }
  }

  function handleErrorNotice(errorCode) {
    return labels.errors[errorCode] ?? labels.errors.default
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-wide text-foreground">
            {labels.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{labels.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {labels.summary.total}: {customers.length}
          </span>
          <button
            type="button"
            onClick={refresh}
            disabled={status === 'loading'}
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm text-foreground hover:bg-accent disabled:pointer-events-none disabled:opacity-50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <RefreshCw
              aria-hidden="true"
              className={`size-3.5 ${status === 'loading' ? 'motion-safe:animate-spin' : ''}`}
            />
            {labels.refresh}
          </button>
          {isAdmin ? (
            <button
              type="button"
              onClick={() => setFormState({ mode: 'create' })}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/80 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <UserRoundPlus aria-hidden="true" className="size-3.5" />
              {labels.addCustomer}
            </button>
          ) : null}
        </div>
      </div>

      {!isAdmin ? (
        <p className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
          {labels.viewOnlyNote}
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard
          hero
          label={labels.summary.total}
          value={status === 'ready' ? String(customers.length) : '—'}
        />
        <SummaryCard
          label={labels.summary.newThisMonth}
          value={status === 'ready' ? String(newThisMonth) : '—'}
        />
        <SummaryCard
          label={labels.summary.withEmail}
          value={status === 'ready' ? String(withEmail) : '—'}
        />
        <SummaryCard
          label={labels.summary.withAddress}
          value={status === 'ready' ? String(withAddress) : '—'}
        />
      </div>

      {status === 'error' ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div>
              <p className="text-sm font-medium text-foreground">{labels.errors.loadFailed}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{handleErrorNotice(error)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {labels.retry}
          </button>
        </div>
      ) : null}

      {notice ? (
        <p
          role="status"
          aria-live="polite"
          className={`rounded-xl border px-3 py-2 text-sm ${
            notice.kind === 'success'
              ? 'border-gold-500/40 bg-gold-400/10 text-gold-300'
              : 'border-destructive/40 bg-destructive/10 text-destructive'
          }`}
        >
          {notice.text}
        </p>
      ) : null}

      {status === 'ready' && customers.length > 0 ? (
        <CustomerFilters
          filters={filters}
          onFiltersChange={setFilters}
          shownCount={visibleCustomers.length}
          totalCount={customers.length}
        />
      ) : null}

      {status === 'loading' && customers.length === 0 ? (
        <LoadingRows />
      ) : status === 'ready' && customers.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="font-display text-2xl text-gold-400">{labels.empty.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{labels.empty.description}</p>
        </div>
      ) : status === 'ready' && visibleCustomers.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="font-display text-2xl text-foreground">{labels.emptySearch.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{labels.emptySearch.description}</p>
        </div>
      ) : status === 'ready' || (status === 'loading' && customers.length > 0) ? (
        <div
          className={status === 'loading' ? 'opacity-60' : undefined}
          aria-busy={status === 'loading'}
        >
          <CustomerTable
            customers={visibleCustomers}
            onView={(customer) => setSelectedId(customer.id)}
          />
        </div>
      ) : null}

      {selectedId !== null && !formState ? (
        <CustomerDetails
          key={selectedId}
          customer={selectedCustomer}
          token={token}
          isAdmin={isAdmin}
          onClose={() => setSelectedId(null)}
          fetchCustomer={fetchCustomer}
          onAuthFailure={unauthorize}
          onEdit={() => setFormState({ mode: 'edit', customerId: selectedId })}
        />
      ) : null}

      {formState ? (
        <CustomerForm
          key={formState.mode === 'edit' ? `edit-${formState.customerId}` : 'create'}
          mode={formState.mode}
          customer={editCustomer}
          customers={customers}
          onSubmit={handleSave}
          onClose={handleFormClose}
        />
      ) : null}
    </div>
  )
}
