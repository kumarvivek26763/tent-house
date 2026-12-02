import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/i18n/useLanguage.js'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet.jsx'
import { StatusBadge } from './EnquiryTable.jsx'
import {
  allowedNextStatuses,
  CONVERTIBLE_STATUSES,
  formatDateTime,
  formatEventDate,
} from '@/services/enquiryAdminAdapter.js'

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

export default function EnquiryDetails({
  enquiryId,
  fallbackEnquiry,
  isAdmin,
  onClose,
  fetchEnquiry,
  onStatusChange,
  onDelete,
  onConvert,
}) {
  const { t } = useLanguage()
  const labels = t.admin.enquiries
  const statusLabels = labels.statuses

  const [detail, setDetail] = useState(() => ({
    enquiry: fallbackEnquiry,
    errorCode: null,
  }))

  const [selectedStatus, setSelectedStatus] = useState(null)
  const [actionPending, setActionPending] = useState(false)
  const [actionMessage, setActionMessage] = useState(null)
  const [deleteStage, setDeleteStage] = useState('idle')
  const [convertStage, setConvertStage] = useState('idle')
  const [convertResult, setConvertResult] = useState(null)

  const fetchEnquiryRef = useRef(fetchEnquiry)

  useEffect(() => {
    fetchEnquiryRef.current = fetchEnquiry
  }, [fetchEnquiry])

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()

    async function loadFresh() {
      const { enquiry, errorCode } = await fetchEnquiryRef.current(enquiryId, {
        signal: controller.signal,
      })
      if (cancelled || errorCode === 'aborted') {
        return
      }
      if (enquiry) {
        setDetail({ enquiry, errorCode: null })
      } else if (!fallbackEnquiry) {
        setDetail({ enquiry: null, errorCode })
      } else {
        setDetail((current) => ({ ...current, errorCode }))
      }
    }

    loadFresh()

    return () => {
      cancelled = true
      controller.abort()
    }
    // fallbackEnquiry is row data for the same fixed enquiry id; it never
    // changes while the drawer is open for this id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enquiryId])

  const enquiry = detail.enquiry

  function errorText(code) {
    return labels.errors[code] ?? labels.errors.default
  }

  async function handleStatusChange() {
    if (!selectedStatus || !enquiry) {
      return
    }
    setActionPending(true)
    setActionMessage(null)
    const { ok, enquiry: updated, errorCode } = await onStatusChange(enquiry.id, selectedStatus)
    setActionPending(false)

    if (ok) {
      setDetail((current) => ({ ...current, enquiry: updated ?? current.enquiry }))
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

  async function handleDelete() {
    if (deleteStage === 'deleting' || !enquiry) {
      return
    }
    if (deleteStage !== 'confirm') {
      setDeleteStage('confirm')
      return
    }
    setDeleteStage('deleting')
    setActionMessage(null)
    const { ok, errorCode } = await onDelete(enquiry.id)
    if (ok) {
      onClose({ deleted: true })
    } else {
      setDeleteStage('idle')
      setActionMessage({ kind: 'error', text: errorText(errorCode) })
    }
  }

  async function reloadDetail({ signal } = {}) {
    const { enquiry: fresh, errorCode: freshError } = await fetchEnquiryRef.current(enquiryId, {
      signal,
    })
    if (fresh) {
      setDetail({ enquiry: fresh, errorCode: null })
    } else {
      setDetail((current) => ({ ...current, errorCode: freshError }))
    }
  }

  async function handleConvert() {
    if (convertStage === 'converting' || !enquiry) {
      return
    }
    if (convertStage !== 'confirm') {
      setConvertStage('confirm')
      return
    }
    setConvertStage('converting')
    setActionMessage(null)
    const { ok, booking, existingBooking, errorCode } = await onConvert(enquiry.id)
    if (ok) {
      setConvertResult(booking)
      setConvertStage('idle')
      setActionMessage({
        kind: 'success',
        text: labels.convert.success.replace('{number}', booking?.bookingNumber ?? '—'),
      })
      const controller = new AbortController()
      await reloadDetail({ signal: controller.signal })
    } else if (existingBooking) {
      setConvertResult(existingBooking)
      setConvertStage('idle')
      setActionMessage({
        kind: 'error',
        text: labels.convert.alreadyExists.replace(
          '{number}',
          existingBooking.bookingNumber ?? '—',
        ),
      })
    } else {
      setConvertStage('idle')
      setActionMessage({ kind: 'error', text: errorText(errorCode) })
    }
  }

  const nextStatuses = allowedNextStatuses(enquiry?.status)
  const isConvertible =
    enquiry !== null &&
    enquiry.customerId !== null &&
    CONVERTIBLE_STATUSES.includes(enquiry.status)

  return (
    <Sheet open onOpenChange={(open) => (!open ? onClose({}) : undefined)}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto bg-card motion-reduce:transition-none sm:max-w-md"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle className="font-display text-xl font-semibold text-foreground">
            {enquiry?.customerName ?? labels.statuses.unknown}
          </SheetTitle>
          <SheetDescription className="flex items-center gap-2">
            <StatusBadge status={enquiry?.status} label={statusLabels[enquiry?.status] ?? enquiry?.status} />
            <span>
              {labels.details.created}:{' '}
              {formatDateTime(enquiry?.createdAt) ?? '—'}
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

        {enquiry ? (
          <div className="flex flex-col gap-5 p-4">
            <section aria-labelledby="enquiry-contact-heading" className="space-y-2">
              <SectionHeading>
                <span id="enquiry-contact-heading">{labels.details.contactHeading}</span>
              </SectionHeading>
              <dl className="space-y-1.5">
                <DetailRow
                  label={labels.details.phone}
                  value={
                    enquiry.customerPhone ? (
                      <a
                        href={`tel:${enquiry.customerPhone}`}
                        className="tabular-nums underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded"
                      >
                        {enquiry.customerPhone}
                      </a>
                    ) : null
                  }
                />
                <DetailRow
                  label={labels.details.email}
                  value={
                    enquiry.customerEmail ? (
                      <a
                        href={`mailto:${enquiry.customerEmail}`}
                        className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded"
                      >
                        {enquiry.customerEmail}
                      </a>
                    ) : null
                  }
                />
                <DetailRow
                  label={labels.details.linkedCustomer}
                  value={
                    enquiry.customerId
                      ? `#${enquiry.customerId}`
                      : labels.details.notLinked
                  }
                  valueClass={enquiry.customerId ? 'text-foreground' : 'text-xs text-muted-foreground'}
                />
              </dl>
            </section>

            <section aria-labelledby="enquiry-event-heading" className="space-y-2">
              <SectionHeading>
                <span id="enquiry-event-heading">{labels.details.eventHeading}</span>
              </SectionHeading>
              <dl className="space-y-1.5">
                <DetailRow label={labels.details.eventType} value={enquiry.eventType} />
                <DetailRow
                  label={labels.details.eventDate}
                  value={
                    <span className="tabular-nums">{formatEventDate(enquiry.eventDate)}</span>
                  }
                />
                <DetailRow label={labels.details.location} value={enquiry.eventLocation} />
              </dl>
            </section>

            <section aria-labelledby="enquiry-services-heading" className="space-y-2">
              <SectionHeading>
                <span id="enquiry-services-heading">{labels.details.servicesHeading}</span>
              </SectionHeading>
              {enquiry.services.length > 0 ? (
                <ul className="space-y-1.5">
                  {enquiry.services.map((service) => (
                    <li
                      key={service.id ?? service.name}
                      className="flex items-baseline justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3 py-1.5 text-sm"
                    >
                      <span className="min-w-0 truncate text-foreground">{service.name ?? '—'}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {service.category ?? ''}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.servicesEmpty}</p>
              )}
            </section>

            <section aria-labelledby="enquiry-message-heading" className="space-y-2">
              <SectionHeading>
                <span id="enquiry-message-heading">{labels.details.messageHeading}</span>
              </SectionHeading>
              {enquiry.message ? (
                <blockquote className="rounded-lg border border-border/60 bg-background/40 px-3 py-2 text-sm leading-relaxed text-blush-200">
                  {enquiry.message}
                </blockquote>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.details.noMessage}</p>
              )}
            </section>

            <section aria-labelledby="enquiry-status-heading" className="space-y-2 border-t border-border/60 pt-4">
              <SectionHeading>
                <span id="enquiry-status-heading">{labels.statusManager.heading}</span>
              </SectionHeading>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{labels.statusManager.current}</span>
                <StatusBadge
                  status={enquiry.status}
                  label={statusLabels[enquiry.status] ?? enquiry.status}
                />
              </div>

              {isAdmin ? (
                nextStatuses.length > 0 ? (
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
                    <div className="flex items-center gap-2">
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
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">{labels.statusManager.none}</p>
                )
              ) : (
                <p className="text-xs text-muted-foreground">{labels.viewOnlyNote}</p>
              )}
            </section>

            <section aria-labelledby="enquiry-record-heading" className="space-y-2 border-t border-border/60 pt-4">
              <SectionHeading>
                <span id="enquiry-record-heading">{labels.details.metaHeading}</span>
              </SectionHeading>
              <dl className="space-y-1.5">
                <DetailRow
                  label={labels.details.created}
                  value={<span className="tabular-nums">{formatDateTime(enquiry.createdAt)}</span>}
                />
                <DetailRow
                  label={labels.details.updated}
                  value={<span className="tabular-nums">{formatDateTime(enquiry.updatedAt)}</span>}
                />
              </dl>
            </section>

            {isAdmin ? (
              <section
                aria-labelledby="enquiry-convert-heading"
                className="space-y-2 border-t border-border/60 pt-4"
              >
                <SectionHeading>
                  <span id="enquiry-convert-heading">{labels.convert.heading}</span>
                </SectionHeading>
                {convertResult ? (
                  <p className="text-sm tabular-nums text-gold-300">
                    {labels.convert.alreadyExists.replace(
                      '{number}',
                      convertResult.bookingNumber ?? '—',
                    )}
                  </p>
                ) : !enquiry.customerId ? (
                  <p className="text-xs text-muted-foreground">{labels.convert.missingCustomer}</p>
                ) : !isConvertible ? (
                  <p className="text-xs text-muted-foreground">{labels.convert.notConvertible}</p>
                ) : (
                  <>
                    <p className="text-xs text-muted-foreground">{labels.convert.eligible}</p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConvert}
                        disabled={convertStage === 'converting'}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                          convertStage === 'idle'
                            ? 'border-gold-500/50 bg-gold-400/10 text-gold-300 hover:bg-gold-400/20'
                            : 'border-gold-400 bg-gold-400 text-background hover:bg-gold-400/80'
                        } disabled:pointer-events-none disabled:opacity-50`}
                      >
                        {convertStage === 'idle'
                          ? labels.convert.button
                          : convertStage === 'confirm'
                            ? labels.convert.confirmButton
                            : labels.convert.converting}
                      </button>
                      {convertStage === 'confirm' ? (
                        <button
                          type="button"
                          onClick={() => setConvertStage('idle')}
                          className="h-8 rounded-lg px-2.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {labels.details.close}
                        </button>
                      ) : null}
                    </div>
                  </>
                )}
              </section>
            ) : null}

            {isAdmin ? (
              <section
                aria-labelledby="enquiry-delete-heading"
                className="space-y-2 border-t border-border/60 pt-4"
              >
                <SectionHeading>
                  <span id="enquiry-delete-heading">{labels.delete.heading}</span>
                </SectionHeading>
                <p className="text-xs text-muted-foreground">{labels.delete.description}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                      deleteStage === 'idle'
                        ? 'border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/20'
                        : 'border-destructive bg-destructive text-white hover:bg-destructive/80'
                    }`}
                  >
                    {deleteStage === 'idle'
                      ? labels.delete.confirm
                      : deleteStage === 'confirm'
                        ? labels.delete.confirmAgain
                        : labels.delete.deleting}
                  </button>
                  {deleteStage === 'confirm' ? (
                    <button
                      type="button"
                      onClick={() => setDeleteStage('idle')}
                      className="h-8 rounded-lg px-2.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {t.admin.enquiries.details.close}
                    </button>
                  ) : null}
                </div>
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
