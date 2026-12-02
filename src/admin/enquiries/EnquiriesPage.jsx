import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { useLanguage } from '@/i18n/useLanguage.js'
import { useAuth } from '@/auth/AuthContext.js'
import { hasAnyRole } from '@/auth/session.js'
import {
  applyEnquiryFilters,
  countByStatus,
  distinctEventTypes,
  sortEnquiries,
} from '@/services/enquiryAdminAdapter.js'
import { createBookingFromEnquiry, listBookings } from '@/services/bookingAdminApi.js'
import { normalizeBooking } from '@/services/bookingAdminAdapter.js'
import { useEnquiries, toEnquiryErrorCode } from './useEnquiries.js'
import EnquiryTable, { StatusBadge } from './EnquiryTable.jsx'
import EnquiryFilters from './EnquiryFilters.jsx'
import EnquiryDetails from './EnquiryDetails.jsx'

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

export default function EnquiriesPage() {
  const { t } = useLanguage()
  const { session } = useAuth()
  const isAdmin = hasAnyRole(session, [ADMIN_ROLE])

  const { status, enquiries, error, refresh, fetchEnquiry, changeStatus, removeEnquiry } =
    useEnquiries()
  const sessionRef = useRef(session)

  useEffect(() => {
    sessionRef.current = session
  }, [session])

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [selectedId, setSelectedId] = useState(null)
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

  const statusLabels = t.admin.enquiries.statuses
  const counts = useMemo(() => countByStatus(enquiries), [enquiries])
  const eventTypes = useMemo(() => distinctEventTypes(enquiries), [enquiries])

  const visibleEnquiries = useMemo(
    () => sortEnquiries(applyEnquiryFilters(enquiries, filters), filters),
    [enquiries, filters],
  )

  const selectedEnquiry = useMemo(
    () => enquiries.find((enquiry) => enquiry.id === selectedId) ?? null,
    [enquiries, selectedId],
  )

  const errorText = (code) => t.admin.enquiries.errors[code] ?? t.admin.enquiries.errors.default

  async function handleDelete(id) {
    const { ok, errorCode } = await removeEnquiry(id)
    if (ok) {
      setSelectedId(null)
      showNotice('success', t.admin.enquiries.messages.deleted)
    } else {
      showNotice('error', errorText(errorCode))
    }
  }

  async function handleConvert(enquiryId) {
    try {
      const existing = (await listBookings({ token: sessionRef.current?.token }))
        .map(normalizeBooking)
        .find((booking) => booking.enquiryId === enquiryId)
      if (existing) {
        return { ok: false, booking: null, existingBooking: existing, errorCode: null }
      }
    } catch {
      return { ok: false, booking: null, existingBooking: null, errorCode: 'default' }
    }

    const { ok: created, errorCode } = await createBookingFromEnquiry(enquiryId, null, {
      token: sessionRef.current?.token,
    })
      .then((data) => ({ ok: true, data, errorCode: null }))
      .catch((error) => ({
        ok: false,
        data: null,
        errorCode: toEnquiryErrorCode(error),
      }))

    if (created) {
      const booking = normalizeBooking(created.data)
      showNotice(
        'success',
        t.admin.enquiries.convert.success.replace('{number}', booking.bookingNumber ?? '—'),
      )
      refresh({ silent: true })
      return { ok: true, booking, existingBooking: null, errorCode: null }
    }
    return { ok: false, booking: null, existingBooking: null, errorCode }
  }

  function handleCloseDrawer() {
    setSelectedId(null)
  }

  const label = t.admin.enquiries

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
            {label.summary.total}: {enquiries.length}
          </span>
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
          value={status === 'ready' ? String(enquiries.length) : '—'}
        />
        <SummaryCard label={label.summary.pending} value={status === 'ready' ? String(counts.PENDING) : '—'} />
        <SummaryCard
          label={label.summary.quotationSent}
          value={status === 'ready' ? String(counts.QUOTATION_SENT) : '—'}
          badge={
            status === 'ready' && counts.QUOTATION_SENT > 0 ? (
              <span className="mt-1 inline-block">
                <StatusBadge status="QUOTATION_SENT" label={statusLabels.QUOTATION_SENT} />
              </span>
            ) : null
          }
        />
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

      {status === 'ready' && enquiries.length > 0 ? (
        <EnquiryFilters
          filters={filters}
          onFiltersChange={setFilters}
          eventTypes={eventTypes}
          statusLabels={statusLabels}
          shownCount={visibleEnquiries.length}
          totalCount={enquiries.length}
        />
      ) : null}

      {status === 'loading' && enquiries.length === 0 ? (
        <LoadingRows />
      ) : status === 'ready' && enquiries.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="font-display text-2xl text-gold-400">{label.empty.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{label.empty.description}</p>
        </div>
      ) : status === 'ready' && visibleEnquiries.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="font-display text-2xl text-foreground">{label.emptyFiltered.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{label.emptyFiltered.description}</p>
        </div>
      ) : status === 'ready' || (status === 'loading' && enquiries.length > 0) ? (
        <div className={status === 'loading' ? 'opacity-60' : undefined} aria-busy={status === 'loading'}>
          <EnquiryTable enquiries={visibleEnquiries} statusLabels={statusLabels} onView={(enquiry) => setSelectedId(enquiry.id)} />
        </div>
      ) : null}

      {selectedId !== null ? (
        <EnquiryDetails
          key={selectedId}
          enquiryId={selectedId}
          fallbackEnquiry={selectedEnquiry}
          isAdmin={isAdmin}
          onClose={handleCloseDrawer}
          fetchEnquiry={fetchEnquiry}
          onStatusChange={changeStatus}
          onDelete={handleDelete}
          onConvert={handleConvert}
        />
      ) : null}
    </div>
  )
}
