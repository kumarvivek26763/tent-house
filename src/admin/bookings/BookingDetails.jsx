import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/i18n/useLanguage.js'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet.jsx'
import { StatusBadge } from './BookingTable.jsx'
import {
  allowedNextStatuses,
  formatBookingAmount,
  formatDateTime,
  formatEventDate,
} from '@/services/bookingAdminAdapter.js'

function DetailRow({ label, value, valueClass = 'text-foreground' }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className={`min-w-0 text-right text-sm ${valueClass}`}>{value ?? '—'}</dd>
    </div>
  )
}

function SectionHeading({ children }) {
  return (
    <h3 className="text-xs font-medium tracking-wide text-muted-foreground">{children}</h3>
  )
}

function useColumnLabels(t, names) {
  return names.map((name) => t.admin.bookings.details.columns[name])
}

export default function BookingDetails({
  bookingId,
  fallbackBooking,
  isAdmin,
  onClose,
  fetchBooking,
  fetchBookingRelated,
  onStatusChange,
  onCancel,
  onComplete,
  onEdit,
}) {
  const { t } = useLanguage()
  const labels = t.admin.bookings
  const statusLabels = labels.statuses

  const [detail, setDetail] = useState(() => ({
    booking: fallbackBooking,
    errorCode: null,
  }))

  const [related, setRelated] = useState(null)
  const [selectedStatus, setSelectedStatus] = useState(null)
  const [actionPending, setActionPending] = useState(false)
  const [actionMessage, setActionMessage] = useState(null)
  const [cancelStage, setCancelStage] = useState('idle')

  const fetchBookingRef = useRef(fetchBooking)
  const fetchBookingRelatedRef = useRef(fetchBookingRelated)

  useEffect(() => {
    fetchBookingRef.current = fetchBooking
    fetchBookingRelatedRef.current = fetchBookingRelated
  }, [fetchBooking, fetchBookingRelated])

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()

    async function loadFresh() {
      const [{ booking, errorCode }, relatedData] = await Promise.all([
        fetchBookingRef.current(bookingId, { signal: controller.signal }),
        fetchBookingRelatedRef.current(bookingId, { signal: controller.signal }),
      ])
      if (cancelled) {
        return
      }
      setRelated(relatedData)
      if (booking) {
        setDetail({ booking, errorCode: null })
      } else if (!fallbackBooking) {
        setDetail({ booking: null, errorCode })
      } else {
        setDetail((current) => ({ ...current, errorCode }))
      }
    }

    loadFresh()

    return () => {
      cancelled = true
      controller.abort()
    }
    // fallbackBooking is row data for the same fixed booking id; it never
    // changes while the drawer is open for this id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId])

  const booking = detail.booking

  function errorText(code) {
    return labels.errors[code] ?? labels.errors.default
  }

  async function handleStatusChange() {
    if (!selectedStatus || !booking) {
      return
    }
    setActionPending(true)
    setActionMessage(null)
    const { ok, booking: updated, errorCode } = await onStatusChange(booking.id, selectedStatus)
    setActionPending(false)

    if (ok) {
      setDetail((current) => ({ ...current, booking: updated ?? current.booking }))
      setSelectedStatus(null)
      setActionMessage({
        kind: 'success',
        text: labels.messages.statusUpdated.replace(
          '{status}',
          statusLabels[updated?.status] ?? updated?.status ?? '—',
        ),
      })
    } else {
      setActionMessage({ kind: 'error', text: errorText(errorCode) })
    }
  }

  async function handleCancel() {
    if (cancelStage === 'deleting' || !booking) {
      return
    }
    if (cancelStage !== 'confirm') {
      setCancelStage('confirm')
      return
    }
    setCancelStage('deleting')
    setActionMessage(null)
    const { ok, booking: updated, errorCode } = await onCancel(booking.id)
    setCancelStage('idle')

    if (ok) {
      setDetail((current) => ({ ...current, booking: updated ?? current.booking }))
      setActionMessage({ kind: 'success', text: labels.messages.cancelled })
    } else {
      setActionMessage({ kind: 'error', text: errorText(errorCode) })
    }
  }

  async function handleComplete() {
    if (!booking || actionPending) {
      return
    }
    setActionPending(true)
    setActionMessage(null)
    const { ok, booking: updated, errorCode } = await onComplete(booking.id)
    setActionPending(false)

    if (ok) {
      setDetail((current) => ({ ...current, booking: updated ?? current.booking }))
      setActionMessage({ kind: 'success', text: labels.messages.completed })
    } else {
      setActionMessage({ kind: 'error', text: errorText(errorCode) })
    }
  }

  const nextStatuses = allowedNextStatuses(booking?.status)
  const serviceColumnLabels = useColumnLabels(t, ['service', 'quantity', 'price', 'subtotal'])

  return (
    <Sheet open onOpenChange={(open) => (!open ? onClose({}) : undefined)}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto bg-card motion-reduce:transition-none sm:max-w-md"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle className="font-display text-xl font-semibold text-foreground">
            {booking?.bookingNumber ?? labels.statuses.unknown}
          </SheetTitle>
          <SheetDescription className="flex items-center gap-2">
            <StatusBadge status={booking?.status} label={statusLabels[booking?.status] ?? booking?.status} />
            <span>
              {labels.details.created}:
              {' '}
              {formatDateTime(booking?.createdAt) ?? '—'}
            </span>
          </SheetDescription>
        </SheetHeader>

        {detail.errorCode ? (
          <p
            role="alert"
            className="mx-4 mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {detail.errorCode === 'forbidden'
              ? errorText('forbidden')
              : `${labels.details.loadFailed} ${errorText(detail.errorCode)}`}
          </p>
        ) : null}

        {booking ? (
          <div className="flex flex-col gap-5 p-4">
            <section aria-labelledby="booking-customer-heading" className="space-y-2">
              <SectionHeading>
                <span id="booking-customer-heading">{labels.details.contactHeading}</span>
              </SectionHeading>
              <dl className="space-y-1.5">
                <DetailRow label={labels.details.customer} value={booking.customerName} />
                <DetailRow
                  label={labels.details.phone}
                  value={
                    booking.customerPhone ? (
                      <a
                        href={`tel:${booking.customerPhone}`}
                        className="tabular-nums underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded"
                      >
                        {booking.customerPhone}
                      </a>
                    ) : null
                  }
                />
                <DetailRow
                  label={labels.details.email}
                  value={
                    booking.customerEmail ? (
                      <a
                        href={`mailto:${booking.customerEmail}`}
                        className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded"
                      >
                        {booking.customerEmail}
                      </a>
                    ) : null
                  }
                />
              </dl>
            </section>

            <section aria-labelledby="booking-event-heading" className="space-y-2">
              <SectionHeading>
                <span id="booking-event-heading">{labels.details.eventHeading}</span>
              </SectionHeading>
              <dl className="space-y-1.5">
                <DetailRow label={labels.details.eventType} value={booking.eventType} />
                <DetailRow
                  label={labels.details.eventDate}
                  value={<span className="tabular-nums">{formatEventDate(booking.eventDate)}</span>}
                />
                <DetailRow label={labels.details.location} value={booking.eventLocation} />
                <DetailRow
                  label={labels.details.sourceEnquiry}
                  value={
                    booking.enquiryId ? `#${booking.enquiryId}` : labels.details.noEnquiry
                  }
                  valueClass={booking.enquiryId ? 'text-foreground' : 'text-xs text-muted-foreground'}
                />
              </dl>
            </section>

            <section aria-labelledby="booking-services-heading" className="space-y-2">
              <SectionHeading>
                <span id="booking-services-heading">{labels.details.servicesHeading}</span>
              </SectionHeading>
              {booking.services.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      {serviceColumnLabels.map((label) => (
                        <th key={label} scope="col" className="pb-1 text-left text-xs font-medium text-muted-foreground">
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {booking.services.map((service) => (
                      <tr key={service.id ?? service.serviceId} className="border-t border-border/60">
                        <td className="py-1.5 text-foreground">
                          <span className="block truncate">{service.name ?? '—'}</span>
                          {service.category ? (
                            <span className="block text-xs text-muted-foreground">{service.category}</span>
                          ) : null}
                        </td>
                        <td className="py-1.5 text-right tabular-nums text-blush-200">
                          ×{service.quantity ?? '—'}
                        </td>
                        <td className="py-1.5 text-right tabular-nums text-muted-foreground">
                          {formatBookingAmount(service.agreedPrice) ?? '—'}
                        </td>
                        <td className="py-1.5 text-right tabular-nums text-foreground">
                          {formatBookingAmount(service.subtotal) ?? '—'}
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t border-border">
                      <td colSpan={3} className="py-1.5 text-right text-xs text-muted-foreground">
                        {labels.details.total}
                      </td>
                      <td className="py-1.5 text-right font-medium tabular-nums text-gold-400">
                        {formatBookingAmount(booking.totalAmount) ?? '—'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.servicesEmpty}</p>
              )}
            </section>

            <section aria-labelledby="booking-financial-heading" className="space-y-2 border-t border-border/60 pt-4">
              <SectionHeading>
                <span id="booking-financial-heading">{labels.details.financialHeading}</span>
              </SectionHeading>
              {!related ? (
                <div className="space-y-1.5" aria-busy="true">
                  <div className="h-4 w-3/4 rounded-md bg-muted motion-safe:animate-pulse" />
                  <div className="h-4 w-1/2 rounded-md bg-muted motion-safe:animate-pulse" />
                </div>
              ) : related.paymentSummary ? (
                <dl className="space-y-1.5">
                  <DetailRow
                    label={labels.details.paymentStatus}
                    value={
                      related.paymentSummary.paymentStatus
                        ? (labels.details.paymentSummaryStatuses[related.paymentSummary.paymentStatus] ??
                          related.paymentSummary.paymentStatus)
                        : null
                    }
                  />
                  <DetailRow
                    label={labels.details.paid}
                    value={
                      <span className="tabular-nums">
                        {formatBookingAmount(related.paymentSummary.totalSuccessfulPayments) ?? '—'}
                      </span>
                    }
                  />
                  <DetailRow
                    label={labels.details.balance}
                    value={
                      <span className="tabular-nums">
                        {formatBookingAmount(related.paymentSummary.remainingBalance) ?? '—'}
                      </span>
                    }
                    valueClass={
                      related.paymentSummary.remainingBalance > 0
                        ? 'tabular-nums text-saffron-400'
                        : 'tabular-nums text-foreground'
                    }
                  />
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.financialUnavailable}</p>
              )}
            </section>

            <section aria-labelledby="booking-payments-heading" className="space-y-2">
              <SectionHeading>
                <span id="booking-payments-heading">{labels.details.paymentsHeading}</span>
              </SectionHeading>
              {!related ? (
                <div className="h-4 w-2/3 rounded-md bg-muted motion-safe:animate-pulse" aria-busy="true" />
              ) : related.payments.length > 0 ? (
                <ul className="space-y-1.5">
                  {related.payments.map((payment) => (
                    <li
                      key={payment.id ?? payment.paymentDate}
                      className="rounded-lg border border-border/60 bg-background/40 px-3 py-1.5 text-sm"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="tabular-nums text-foreground">
                          {formatBookingAmount(payment.amount) ?? '—'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {payment.paymentType
                            ? labels.details.paymentTypes[payment.paymentType] ?? payment.paymentType
                            : '—'}
                          {' · '}
                          {payment.paymentMethod
                            ? labels.details.paymentMethods[payment.paymentMethod] ?? payment.paymentMethod
                            : '—'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {payment.paymentStatus
                          ? labels.details.paymentStatuses[payment.paymentStatus] ?? payment.paymentStatus
                          : '—'}
                        {payment.paymentDate ? ` · ${formatDateTime(payment.paymentDate)}` : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : related.paymentsFailed ? (
                <p className="text-sm text-muted-foreground">{labels.details.paymentsUnavailable}</p>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.paymentsEmpty}</p>
              )}
            </section>

            <section aria-labelledby="booking-invoices-heading" className="space-y-2">
              <SectionHeading>
                <span id="booking-invoices-heading">{labels.details.invoicesHeading}</span>
              </SectionHeading>
              {!related ? (
                <div className="h-4 w-2/3 rounded-md bg-muted motion-safe:animate-pulse" aria-busy="true" />
              ) : related.invoices.length > 0 ? (
                <ul className="space-y-1.5">
                  {related.invoices.map((invoice) => (
                    <li
                      key={invoice.id ?? invoice.invoiceNumber}
                      className="rounded-lg border border-border/60 bg-background/40 px-3 py-1.5 text-sm"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="truncate tabular-nums text-foreground">
                          {invoice.invoiceNumber ?? '—'}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {invoice.status
                            ? labels.details.invoiceStatuses[invoice.status] ?? invoice.status
                            : '—'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                        {labels.details.invoiceTotal}: {formatBookingAmount(invoice.totalAmount) ?? '—'} ·{' '}
                        {labels.details.invoiceBalance}: {formatBookingAmount(invoice.balanceDue) ?? '—'}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : related.invoicesFailed ? (
                <p className="text-sm text-muted-foreground">{labels.details.invoicesUnavailable}</p>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.invoicesEmpty}</p>
              )}
            </section>

            <section aria-labelledby="booking-allocations-heading" className="space-y-2">
              <SectionHeading>
                <span id="booking-allocations-heading">{labels.details.allocationsHeading}</span>
              </SectionHeading>
              {!related ? (
                <div className="h-4 w-2/3 rounded-md bg-muted motion-safe:animate-pulse" aria-busy="true" />
              ) : related.allocations.length > 0 ? (
                <ul className="space-y-1.5">
                  {related.allocations.map((allocation) => (
                    <li
                      key={allocation.id ?? allocation.itemName}
                      className="rounded-lg border border-border/60 bg-background/40 px-3 py-1.5 text-sm"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0 truncate text-foreground">{allocation.itemName ?? '—'}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {allocation.allocationStatus
                            ? labels.details.allocationStatuses[allocation.allocationStatus] ??
                              allocation.allocationStatus
                            : '—'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                        {labels.details.allocated}: {allocation.allocatedQuantity ?? '—'} ·{' '}
                        {labels.details.outstanding}: {allocation.outstandingQuantity ?? '—'} ·{' '}
                        {labels.details.returned}: {allocation.returnedQuantity ?? '—'}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : related.allocationsFailed ? (
                <p className="text-sm text-muted-foreground">{labels.details.allocationsUnavailable}</p>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.allocationsEmpty}</p>
              )}
            </section>

            <section aria-labelledby="booking-notes-heading" className="space-y-2">
              <SectionHeading>
                <span id="booking-notes-heading">{labels.details.notesHeading}</span>
              </SectionHeading>
              {booking.notes ? (
                <blockquote className="rounded-lg border border-border/60 bg-background/40 px-3 py-2 text-sm leading-relaxed text-blush-200">
                  {booking.notes}
                </blockquote>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.noNotes}</p>
              )}
            </section>

            <section aria-labelledby="booking-status-heading" className="space-y-2 border-t border-border/60 pt-4">
              <SectionHeading>
                <span id="booking-status-heading">{labels.statusManager.heading}</span>
              </SectionHeading>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{labels.statusManager.current}</span>
                <StatusBadge
                  status={booking.status}
                  label={statusLabels[booking.status] ?? booking.status}
                />
              </div>

              {isAdmin ? (
                <div className="space-y-2.5">
                  {nextStatuses.length > 0 ? (
                    <div className="space-y-2.5">
                      <fieldset className="flex flex-wrap gap-1.5">
                        <legend className="sr-only">{labels.statusManager.allowed}</legend>
                        {nextStatuses.map((status) => {
                          const selected = selectedStatus === status
                          return (
                            <button
                              key={status}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setSelectedStatus(selected ? null : status)
                                setActionMessage(null)
                              }}
                              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none ${
                                selected
                                  ? 'border-gold-400 bg-gold-400/20 text-gold-300'
                                  : 'border-border text-blush-200 hover:bg-accent'
                              }`}
                            >
                              {statusLabels[status] ?? status}
                            </button>
                          )
                        })}
                      </fieldset>
                      <button
                        type="button"
                        onClick={handleStatusChange}
                        disabled={!selectedStatus || actionPending}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:pointer-events-none disabled:opacity-50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        {actionPending
                          ? labels.statusManager.updating
                          : labels.statusManager.confirm}
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">{labels.statusManager.none}</p>
                  )}

                  {booking.status === 'CONFIRMED' ? (
                    <button
                      type="button"
                      onClick={handleComplete}
                      disabled={actionPending}
                      className="inline-flex h-8 items-center rounded-lg border border-gold-500/50 bg-gold-400/10 px-3 text-sm font-medium text-gold-300 hover:bg-gold-400/20 disabled:pointer-events-none disabled:opacity-50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {labels.statusManager.complete}
                    </button>
                  ) : null}

                  {nextStatuses.includes('CANCELLED') ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={cancelStage === 'deleting' || actionPending}
                        className={`inline-flex h-8 items-center rounded-lg border px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                          cancelStage === 'idle'
                            ? 'border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/20'
                            : 'border-destructive bg-destructive text-white hover:bg-destructive/80'
                        } disabled:pointer-events-none disabled:opacity-50`}
                      >
                        {cancelStage === 'idle'
                          ? labels.statusManager.cancel
                          : cancelStage === 'confirm'
                            ? labels.statusManager.cancelConfirm
                            : labels.statusManager.cancelling}
                      </button>
                      {cancelStage === 'confirm' ? (
                        <button
                          type="button"
                          onClick={() => setCancelStage('idle')}
                          className="h-8 rounded-lg px-2.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {labels.details.close}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">{labels.viewOnlyNote}</p>
              )}
            </section>

            <section aria-labelledby="booking-record-heading" className="space-y-2 border-t border-border/60 pt-4">
              <SectionHeading>
                <span id="booking-record-heading">{labels.details.metaHeading}</span>
              </SectionHeading>
              <dl className="space-y-1.5">
                <DetailRow
                  label={labels.details.created}
                  value={<span className="tabular-nums">{formatDateTime(booking.createdAt)}</span>}
                />
                <DetailRow
                  label={labels.details.updated}
                  value={<span className="tabular-nums">{formatDateTime(booking.updatedAt)}</span>}
                />
              </dl>
            </section>

            {isAdmin && (booking.status === 'PENDING' || booking.status === 'CONFIRMED') ? (
              <section aria-labelledby="booking-edit-heading" className="space-y-2 border-t border-border/60 pt-4">
                <SectionHeading>
                  <span id="booking-edit-heading">{labels.edit.heading}</span>
                </SectionHeading>
                <p className="text-xs text-muted-foreground">{labels.edit.description}</p>
                <button
                  type="button"
                  onClick={() => onEdit(booking)}
                  className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {labels.edit.button}
                </button>
              </section>
            ) : null}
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

        <div aria-live="polite" className="px-4 pb-4">
          {actionMessage ? (
            <p
              className={`rounded-lg border px-3 py-2 text-sm ${
                actionMessage.kind === 'success'
                  ? 'border-gold-500/40 bg-gold-400/10 text-gold-300'
                  : 'border-destructive/40 bg-destructive/10 text-destructive'
              }`}
            >
              {actionMessage.text}
            </p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
