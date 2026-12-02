import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/i18n/useLanguage.js'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet.jsx'
import { StatusBadge } from '@/admin/enquiries/EnquiryTable.jsx'
import { listEnquiries } from '@/services/enquiryAdminApi.js'
import { listBookings } from '@/services/bookingAdminApi.js'
import {
  normalizeEnquiryList,
  formatEventDate,
} from '@/services/enquiryAdminAdapter.js'
import {
  formatDate,
  formatDateTime,
  formatInr,
  normalizeBookingForCustomer,
} from '@/services/customerAdminAdapter.js'
import { toCustomerErrorCode } from './useCustomers.js'

function DetailRow({ label, children }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right text-sm text-foreground">{children ?? '—'}</dd>
    </div>
  )
}

function SectionHeading({ id, children }) {
  return (
    <h3 id={id} className="text-xs font-medium tracking-wide text-muted-foreground">
      {children}
    </h3>
  )
}

function BookingStatusBadge({ status, label }) {
  const color =
    status === 'CONFIRMED' || status === 'COMPLETED'
      ? 'var(--color-gold-400)'
      : status === 'PENDING'
        ? 'var(--color-saffron-400)'
        : status === 'CANCELLED'
          ? 'var(--color-magenta-400)'
          : 'var(--border)'
  return (
    <span
      className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium text-blush-200"
      style={{
        borderColor: color,
        background: `color-mix(in oklab, ${color} 18%, transparent)`,
      }}
    >
      {label ?? status ?? '—'}
    </span>
  )
}

export default function CustomerDetails({
  customer: fallbackCustomer,
  token,
  isAdmin,
  onClose,
  fetchCustomer,
  onAuthFailure,
  onEdit,
}) {
  const { t } = useLanguage()
  const labels = t.admin.customers
  const bookingStatusLabels = t.admin.dashboard.statuses

  const [detail, setDetail] = useState(() => ({
    customer: fallbackCustomer,
    errorCode: null,
  }))
  const [related, setRelated] = useState({
    status: 'loading',
    enquiries: [],
    bookings: [],
    errorCode: null,
  })

  const fetchCustomerRef = useRef(fetchCustomer)
  useEffect(() => {
    fetchCustomerRef.current = fetchCustomer
  }, [fetchCustomer])

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()

    async function loadFresh() {
      const { customer, errorCode } = await fetchCustomerRef.current(fallbackCustomer.id, {
        signal: controller.signal,
      })
      if (cancelled || errorCode === 'aborted') {
        return
      }
      if (customer) {
        setDetail({ customer, errorCode: null })
      } else {
        setDetail((current) => ({ ...current, errorCode }))
      }
    }

    loadFresh()

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [fallbackCustomer.id])

  const customerId = detail.customer?.id ?? fallbackCustomer.id

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()

    async function loadRelated() {
      setRelated({ status: 'loading', enquiries: [], bookings: [], errorCode: null })
      // The backend has no per-customer relationship endpoint; the complete
      // enquiry and booking lists are readable by this role, so the histories
      // are filtered client-side by customerId.
      const [enquiriesResult, bookingsResult] = await Promise.all([
        listEnquiries({ token, signal: controller.signal }).then(
          (data) => ({ data }),
          (error) => ({ error }),
        ),
        listBookings({ token, signal: controller.signal }).then(
          (data) => ({ data }),
          (error) => ({ error }),
        ),
      ])
      if (cancelled) {
        return
      }

      if (enquiriesResult.error?.status === 401 || bookingsResult.error?.status === 401) {
        onAuthFailure()
        return
      }

      const enquiries = (enquiriesResult.data ?? [])
        .map((raw) => {
          const enquiry = normalizeEnquiryList([raw])[0]
          return enquiry
        })
        .filter((enquiry) => enquiry.customerId === customerId)
      const bookings = (bookingsResult.data ?? [])
        .map(normalizeBookingForCustomer)
        .filter((booking) => booking.customerId === customerId)

      const failure = enquiriesResult.error ?? bookingsResult.error ?? null
      setRelated({
        status: 'ready',
        enquiries,
        bookings,
        errorCode: failure ? toCustomerErrorCode(failure) : null,
      })
    }

    loadRelated()

    return () => {
      cancelled = true
      controller.abort()
    }
    // Reload only when the drawer target or auth state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId, token])

  const customer = detail.customer

  return (
    <Sheet open onOpenChange={(open) => (!open ? onClose({}) : undefined)}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto bg-card motion-reduce:transition-none sm:max-w-md"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle className="font-display text-xl font-semibold text-foreground">
            {customer?.name ?? t.admin.customers.statuses.unknown}
          </SheetTitle>
          <SheetDescription className="flex items-center gap-2">
            <span className="tabular-nums">#{customerId ?? '—'}</span>
            <span>
              {labels.details.added}: {formatDateTime(customer?.createdAt) ?? '—'}
            </span>
          </SheetDescription>
        </SheetHeader>

        {detail.errorCode ? (
          <p
            role="alert"
            className="mx-4 mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {labels.details.loadFailed} {labels.errors[detail.errorCode] ?? labels.errors.default}
          </p>
        ) : null}

        {customer ? (
          <div className="flex flex-col gap-5 p-4">
            <section aria-labelledby="customer-contact-heading" className="space-y-2">
              <SectionHeading id="customer-contact-heading">
                {labels.details.contactHeading}
              </SectionHeading>
              <dl className="space-y-1.5">
                <DetailRow label={labels.details.phone}>
                  {customer.phone ? (
                    <a
                      href={`tel:${customer.phone}`}
                      className="rounded tabular-nums underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {customer.phone}
                    </a>
                  ) : null}
                </DetailRow>
                <DetailRow label={labels.details.email}>
                  {customer.email ? (
                    <a
                      href={`mailto:${customer.email}`}
                      className="rounded underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {customer.email}
                    </a>
                  ) : null}
                </DetailRow>
                <DetailRow label={labels.details.address}>
                  <span className="whitespace-pre-line">{customer.address ?? '—'}</span>
                </DetailRow>
              </dl>
            </section>

            <section
              aria-labelledby="customer-enquiries-heading"
              className="space-y-2 border-t border-border/60 pt-4"
            >
              <SectionHeading id="customer-enquiries-heading">
                {labels.details.enquiriesHeading}
              </SectionHeading>
              {related.status === 'loading' ? (
                <div className="space-y-1.5" aria-busy="true">
                  <div className="h-5 w-3/4 rounded-md bg-muted motion-safe:animate-pulse" />
                  <div className="h-5 w-1/2 rounded-md bg-muted motion-safe:animate-pulse" />
                </div>
              ) : related.enquiries.length > 0 ? (
                <ul className="space-y-1.5">
                  {related.enquiries.map((enquiry) => (
                    <li
                      key={enquiry.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background/40 px-3 py-1.5 text-sm"
                    >
                      <span className="min-w-0 truncate text-foreground">
                        {enquiry.eventType ?? '—'}
                        <span className="ml-2 text-xs tabular-nums text-muted-foreground">
                          {formatEventDate(enquiry.eventDate) ?? ''}
                        </span>
                      </span>
                      <StatusBadge
                        status={enquiry.status}
                        label={t.admin.enquiries.statuses[enquiry.status] ?? enquiry.status}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.enquiriesEmpty}</p>
              )}
            </section>

            <section
              aria-labelledby="customer-bookings-heading"
              className="space-y-2 border-t border-border/60 pt-4"
            >
              <SectionHeading id="customer-bookings-heading">
                {labels.details.bookingsHeading}
              </SectionHeading>
              {related.status === 'loading' ? (
                <div className="space-y-1.5" aria-busy="true">
                  <div className="h-5 w-3/4 rounded-md bg-muted motion-safe:animate-pulse" />
                </div>
              ) : related.bookings.length > 0 ? (
                <ul className="space-y-1.5">
                  {related.bookings.map((booking) => (
                    <li
                      key={booking.id}
                      className="rounded-lg border border-border/60 bg-background/40 px-3 py-2 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate font-medium text-foreground">
                          {booking.bookingNumber ?? '—'}
                        </span>
                        <BookingStatusBadge
                          status={booking.status}
                          label={bookingStatusLabels[booking.status] ?? booking.status}
                        />
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="truncate">
                          {booking.eventType ?? '—'}
                          {booking.eventDate ? ` · ${formatEventDate(booking.eventDate) ?? ''}` : ''}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {formatInr(booking.totalAmount) ?? '—'}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.bookingsEmpty}</p>
              )}
              {related.status === 'ready' && related.errorCode ? (
                <p className="text-xs text-muted-foreground">
                  {labels.errors[related.errorCode] ?? labels.errors.default}
                </p>
              ) : null}
            </section>

            <section
              aria-labelledby="customer-record-heading"
              className="space-y-2 border-t border-border/60 pt-4"
            >
              <SectionHeading id="customer-record-heading">
                {labels.details.metaHeading}
              </SectionHeading>
              <dl className="space-y-1.5">
                <DetailRow label={labels.details.added}>
                  <span className="tabular-nums">{formatDate(customer.createdAt)}</span>
                </DetailRow>
                <DetailRow label={labels.details.updated}>
                  <span className="tabular-nums">{formatDateTime(customer.updatedAt)}</span>
                </DetailRow>
              </dl>
            </section>

            <div className="border-t border-border/60 pt-4">
              {isAdmin ? (
                <button
                  type="button"
                  onClick={onEdit}
                  className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {labels.details.edit}
                </button>
              ) : (
                <p className="text-xs text-muted-foreground">{labels.viewOnlyNote}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3 p-4" aria-busy="true">
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="h-4 w-full rounded-md bg-muted motion-safe:animate-pulse"
                style={{ width: row === 1 ? '70%' : '90%' }}
              />
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
