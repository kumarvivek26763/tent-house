import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Plus, RefreshCw } from 'lucide-react'
import { useLanguage } from '@/i18n/useLanguage.js'
import { useAuth } from '@/auth/AuthContext.js'
import { hasAnyRole } from '@/auth/session.js'
import { listCustomers } from '@/services/customerAdminApi.js'
import { fetchPublicServices } from '@/services/servicesApi.js'
import {
  applyBookingFilters,
  countByStatus,
  distinctEventTypes,
  sortBookings,
} from '@/services/bookingAdminAdapter.js'
import { useBookings } from './useBookings.js'
import BookingTable, { StatusBadge } from './BookingTable.jsx'
import BookingFilters from './BookingFilters.jsx'
import BookingDetails from './BookingDetails.jsx'
import BookingForm from './BookingForm.jsx'

const ADMIN_ROLE = 'ROLE_ADMIN'
const DEFAULT_FILTERS = { search: '', status: 'ALL', eventType: 'ALL', sortBy: 'created-desc' }

function SummaryCard({ label, value, hero = false, badge = null }) {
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
      {badge}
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

export default function BookingsPage() {
  const { t } = useLanguage()
  const { session } = useAuth()
  const isAdmin = hasAnyRole(session, [ADMIN_ROLE])

  const {
    status,
    bookings,
    error,
    refresh,
    fetchBooking,
    fetchBookingRelated,
    saveBooking,
    changeStatus,
    cancel,
    complete,
  } = useBookings()

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [selectedId, setSelectedId] = useState(null)
  const [formState, setFormState] = useState(null)
  const [customers, setCustomers] = useState([])
  const [servicesCatalog, setServicesCatalog] = useState([])
  const [formOptionsError, setFormOptionsError] = useState(false)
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

  async function openForm() {
    setFormOptionsError(false)
    if (customers.length === 0 || servicesCatalog.length === 0) {
      const token = session?.token
      const [customersResult, servicesResult] = await Promise.allSettled([
        listCustomers({ token }),
        fetchPublicServices(),
      ])
      const loadedCustomers = customersResult.status === 'fulfilled' ? customersResult.value : []
      const loadedServices = servicesResult.status === 'fulfilled' ? servicesResult.value : []
      if (customersResult.status === 'fulfilled') {
        setCustomers(loadedCustomers)
      }
      if (servicesResult.status === 'fulfilled') {
        setServicesCatalog(loadedServices)
      }
      if (
        loadedCustomers.length === 0 ||
        loadedServices.filter((service) => service?.active === true).length === 0
      ) {
        setFormOptionsError(true)
        return
      }
    }
    setFormState({ mode: 'create', booking: null })
  }

  async function handleSave({ id, values }) {
    const { ok, booking, errorCode, serverMessage } = await saveBooking({ id, payload: values })
    if (ok) {
      setFormState(null)
      setSelectedId(null)
      showNotice(
        'success',
        (id ? t.admin.bookings.messages.updated : t.admin.bookings.messages.created).replace(
          '{number}',
          booking?.bookingNumber ?? '—',
        ),
      )
      return { ok: true }
    }
    return { ok: false, errorCode, serverMessage }
  }

  function handleCloseForm() {
    setFormState(null)
  }

  const statusLabels = t.admin.bookings.statuses
  const counts = useMemo(() => countByStatus(bookings), [bookings])
  const eventTypes = useMemo(() => distinctEventTypes(bookings), [bookings])

  const visibleBookings = useMemo(
    () => sortBookings(applyBookingFilters(bookings, filters), filters),
    [bookings, filters],
  )

  const selectedBooking = useMemo(
    () => bookings.find((booking) => booking.id === selectedId) ?? null,
    [bookings, selectedId],
  )

  const errorText = (code) => t.admin.bookings.errors[code] ?? t.admin.bookings.errors.default

  const label = t.admin.bookings

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-wide text-foreground">
            {label.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{label.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {label.summary.total}: {bookings.length}
          </span>
          {isAdmin ? (
            <button
              type="button"
              onClick={openForm}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/80 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Plus aria-hidden="true" className="size-3.5" />
              {label.newBooking}
            </button>
          ) : null}
          <button
            type="button"
            onClick={refresh}
            disabled={status === 'loading'}
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm text-foreground hover:bg-accent disabled:pointer-events-none disabled:opacity-50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <RefreshCw aria-hidden="true" className={`size-3.5 ${status === 'loading' ? 'motion-safe:animate-spin' : ''}`} />
            {label.refresh}
          </button>
        </div>
      </div>

      {!isAdmin ? <p className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground">{label.viewOnlyNote}</p> : null}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard
          hero
          label={label.summary.total}
          value={status === 'ready' ? String(bookings.length) : '—'}
        />
        <SummaryCard label={label.summary.pending} value={status === 'ready' ? String(counts.PENDING) : '—'} />
        <SummaryCard
          label={label.summary.confirmed}
          value={status === 'ready' ? String(counts.CONFIRMED) : '—'}
          badge={
            status === 'ready' && counts.CONFIRMED > 0 ? (
              <span className="mt-1 inline-block">
                <StatusBadge status="CONFIRMED" label={statusLabels.CONFIRMED} />
              </span>
            ) : null
          }
        />
        <SummaryCard
          label={label.summary.completed}
          value={status === 'ready' ? String(counts.COMPLETED) : '—'}
          badge={
            status === 'ready' && counts.COMPLETED > 0 ? (
              <span className="mt-1 inline-block">
                <StatusBadge status="COMPLETED" label={statusLabels.COMPLETED} />
              </span>
            ) : null
          }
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
              <p className="text-sm font-medium text-foreground">{label.errors.loadFailed}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{errorText(error)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {label.retry}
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

      {formOptionsError ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {label.formOptionsError}
        </p>
      ) : null}

      {status === 'ready' && bookings.length > 0 ? (
        <BookingFilters
          filters={filters}
          onFiltersChange={setFilters}
          eventTypes={eventTypes}
          statusLabels={statusLabels}
          shownCount={visibleBookings.length}
          totalCount={bookings.length}
        />
      ) : null}

      {status === 'loading' && bookings.length === 0 ? (
        <LoadingRows />
      ) : status === 'ready' && bookings.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="font-display text-2xl text-gold-400">{label.empty.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{label.empty.description}</p>
        </div>
      ) : status === 'ready' && visibleBookings.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="font-display text-2xl text-foreground">{label.emptyFiltered.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{label.emptyFiltered.description}</p>
        </div>
      ) : status === 'ready' || (status === 'loading' && bookings.length > 0) ? (
        <div className={status === 'loading' ? 'opacity-60' : undefined} aria-busy={status === 'loading'}>
          <BookingTable bookings={visibleBookings} statusLabels={statusLabels} onView={(booking) => setSelectedId(booking.id)} />
        </div>
      ) : null}

      {selectedId !== null ? (
        <BookingDetails
          key={selectedId}
          bookingId={selectedId}
          fallbackBooking={selectedBooking}
          isAdmin={isAdmin}
          onClose={() => setSelectedId(null)}
          fetchBooking={fetchBooking}
          fetchBookingRelated={fetchBookingRelated}
          onStatusChange={changeStatus}
          onCancel={cancel}
          onComplete={complete}
          onEdit={(booking) => {
            setSelectedId(null)
            setFormState({ mode: 'edit', booking })
          }}
        />
      ) : null}

      {formState ? (
        <BookingForm
          mode={formState.mode}
          booking={formState.booking}
          customers={customers}
          servicesCatalog={servicesCatalog}
          onSubmit={handleSave}
          onClose={handleCloseForm}
        />
      ) : null}
    </div>
  )
}
