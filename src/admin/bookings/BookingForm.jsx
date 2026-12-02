import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useLanguage } from '@/i18n/useLanguage.js'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet.jsx'
import {
  buildBookingPayload,
  computeEstimatedTotal,
  formatInr,
  validateBookingInput,
} from '@/services/bookingAdminAdapter.js'

const EMPTY_ROW = { serviceId: '', quantity: '1', agreedPrice: '' }

const inputClass =
  'mt-1 h-9 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive'

function serviceOptions(servicesCatalog) {
  return (Array.isArray(servicesCatalog) ? servicesCatalog : [])
    .filter((service) => service?.active === true)
    .map((service) => ({
      id: service.id,
      name: service.name ?? `#${service.id}`,
      basePrice: service.basePrice ?? null,
    }))
}

function fieldErrorText(field, code, t) {
  const formErrors = t.admin.bookings.form.errors
  if (code === 'required') {
    return formErrors.required.replace('{field}', t.admin.bookings.form.fields[field])
  }
  if (code === 'too_long') {
    return formErrors.tooLong.replace('{field}', t.admin.bookings.form.fields[field])
  }
  return (
    formErrors[code] ?? formErrors.default
  )
}

export default function BookingForm({
  mode,
  booking,
  customers,
  servicesCatalog,
  onSubmit,
  onClose,
}) {
  const { t } = useLanguage()
  const labels = t.admin.bookings.form

  const catalog = serviceOptions(servicesCatalog)
  const catalogById = new Map(catalog.map((service) => [String(service.id), service]))

  const [values, setValues] = useState(() => {
    if (mode === 'edit' && booking) {
      return {
        customerId: booking.customerId ? String(booking.customerId) : '',
        eventType: booking.eventType ?? '',
        eventDate: booking.eventDate ?? '',
        eventLocation: booking.eventLocation ?? '',
        notes: booking.notes ?? '',
        services: (booking.services ?? []).map((service) => ({
          serviceId: service.serviceId ? String(service.serviceId) : '',
          quantity: service.quantity ? String(service.quantity) : '1',
          agreedPrice: service.agreedPrice === null ? '' : String(service.agreedPrice),
        })),
      }
    }
    return {
      customerId: '',
      eventType: '',
      eventDate: '',
      eventLocation: '',
      notes: '',
      services: [{ ...EMPTY_ROW }],
    }
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)

  const estimatedTotal = computeEstimatedTotal(values.services, servicesCatalog)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function updateServiceRow(index, patch) {
    setValues((current) => ({
      ...current,
      services: current.services.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row,
      ),
    }))
  }

  function addServiceRow() {
    setValues((current) => ({ ...current, services: [...current.services, { ...EMPTY_ROW }] }))
  }

  function removeServiceRow(index) {
    setValues((current) => ({
      ...current,
      services: current.services.filter((_, rowIndex) => rowIndex !== index),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) {
      return
    }

    const { errors, values: cleanValues } = validateBookingInput(values)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setFormError(null)
      return
    }
    setFieldErrors({})
    setFormError(null)
    setSubmitting(true)

    const { ok, errorCode, serverMessage } = await onSubmit({
      id: mode === 'edit' ? booking?.id ?? null : null,
      values: buildBookingPayload(cleanValues),
    })
    setSubmitting(false)

    if (ok) {
      onClose({ saved: true })
      return
    }

    setFormError(
      serverMessage ?? (t.admin.bookings.errors[errorCode] ?? t.admin.bookings.errors.default),
    )
  }

  return (
    <Sheet open onOpenChange={(open) => (!open && !submitting ? onClose({}) : undefined)}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto bg-card motion-reduce:transition-none sm:max-w-md"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle className="font-display text-xl font-semibold text-foreground">
            {mode === 'edit' ? labels.editTitle : labels.createTitle}
          </SheetTitle>
          <SheetDescription>
            {mode === 'edit' ? labels.editSubtitle : labels.createSubtitle}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4" noValidate>
          <div>
            <label htmlFor="booking-customer" className="text-sm text-muted-foreground">
              {labels.fields.customer}
            </label>
            <select
              id="booking-customer"
              value={values.customerId}
              onChange={(event) => update('customerId', event.target.value)}
              aria-invalid={fieldErrors.customerId ? 'true' : undefined}
              aria-describedby={fieldErrors.customerId ? 'booking-customer-error' : undefined}
              className={inputClass}
            >
              <option value="">{labels.customerPlaceholder}</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name ?? `#${customer.id}`}
                  {customer.phone ? ` · ${customer.phone}` : ''}
                </option>
              ))}
            </select>
            {fieldErrors.customerId ? (
              <p id="booking-customer-error" className="mt-1 text-xs text-destructive">
                {fieldErrorText('customer', fieldErrors.customerId, t)}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="booking-event-type" className="text-sm text-muted-foreground">
              {labels.fields.eventType}
            </label>
            <input
              id="booking-event-type"
              type="text"
              value={values.eventType}
              maxLength={100}
              onChange={(event) => update('eventType', event.target.value)}
              aria-invalid={fieldErrors.eventType ? 'true' : undefined}
              aria-describedby={fieldErrors.eventType ? 'booking-event-type-error' : undefined}
              className={inputClass}
            />
            {fieldErrors.eventType ? (
              <p id="booking-event-type-error" className="mt-1 text-xs text-destructive">
                {fieldErrorText('eventType', fieldErrors.eventType, t)}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="booking-event-date" className="text-sm text-muted-foreground">
              {labels.fields.eventDate}
            </label>
            <input
              id="booking-event-date"
              type="date"
              value={values.eventDate}
              onChange={(event) => update('eventDate', event.target.value)}
              aria-invalid={fieldErrors.eventDate ? 'true' : undefined}
              aria-describedby={fieldErrors.eventDate ? 'booking-event-date-error' : undefined}
              className={inputClass}
            />
            {fieldErrors.eventDate ? (
              <p id="booking-event-date-error" className="mt-1 text-xs text-destructive">
                {fieldErrorText('eventDate', fieldErrors.eventDate, t)}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="booking-location" className="text-sm text-muted-foreground">
              {labels.fields.eventLocation}
            </label>
            <input
              id="booking-location"
              type="text"
              value={values.eventLocation}
              maxLength={255}
              onChange={(event) => update('eventLocation', event.target.value)}
              aria-invalid={fieldErrors.eventLocation ? 'true' : undefined}
              aria-describedby={fieldErrors.eventLocation ? 'booking-location-error' : undefined}
              className={inputClass}
            />
            {fieldErrors.eventLocation ? (
              <p id="booking-location-error" className="mt-1 text-xs text-destructive">
                {fieldErrorText('eventLocation', fieldErrors.eventLocation, t)}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="booking-notes" className="text-sm text-muted-foreground">
              {labels.fields.notes}
            </label>
            <textarea
              id="booking-notes"
              value={values.notes}
              rows={3}
              maxLength={5000}
              onChange={(event) => update('notes', event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm text-muted-foreground">{labels.servicesHeading}</legend>

            {values.services.map((row, index) => {
              const rowErrors = fieldErrors.serviceRows?.[index] ?? {}
              const selectedService = catalogById.get(String(row.serviceId))
              return (
                <div
                  key={index}
                  className="rounded-lg border border-border/60 bg-background/40 p-2.5"
                >
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 grow">
                      <label
                        htmlFor={`booking-service-${index}`}
                        className="sr-only"
                      >
                        {labels.fields.service}
                      </label>
                      <select
                        id={`booking-service-${index}`}
                        value={row.serviceId}
                        onChange={(event) => updateServiceRow(index, { serviceId: event.target.value })}
                        aria-invalid={rowErrors.serviceId ? 'true' : undefined}
                        className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                      >
                        <option value="">{labels.servicePlaceholder}</option>
                        {catalog.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {values.services.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeServiceRow(index)}
                        className="mt-1 rounded-lg border border-border p-2 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        aria-label={labels.removeService}
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                      </button>
                    ) : null}
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor={`booking-quantity-${index}`} className="text-xs text-muted-foreground">
                        {labels.fields.quantity}
                      </label>
                      <input
                        id={`booking-quantity-${index}`}
                        type="number"
                        min={1}
                        step={1}
                        value={row.quantity}
                        onChange={(event) => updateServiceRow(index, { quantity: event.target.value })}
                        aria-invalid={rowErrors.quantity ? 'true' : undefined}
                        className="mt-1 h-8 w-full rounded-lg border border-border bg-background px-2 text-sm tabular-nums text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                      />
                      {rowErrors.quantity ? (
                        <p className="mt-1 text-xs text-destructive">
                          {labels.errors.quantityMin}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor={`booking-price-${index}`} className="text-xs text-muted-foreground">
                        {labels.fields.agreedPrice}
                      </label>
                      <input
                        id={`booking-price-${index}`}
                        type="text"
                        inputMode="decimal"
                        value={row.agreedPrice}
                        placeholder={selectedService?.basePrice != null ? String(selectedService.basePrice) : ''}
                        onChange={(event) => updateServiceRow(index, { agreedPrice: event.target.value })}
                        aria-invalid={rowErrors.agreedPrice ? 'true' : undefined}
                        className="mt-1 h-8 w-full rounded-lg border border-border bg-background px-2 text-sm tabular-nums text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                      />
                      {rowErrors.agreedPrice ? (
                        <p className="mt-1 text-xs text-destructive">
                          {labels.errors.priceInvalid}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              )
            })}

            {fieldErrors.services ? (
              <p className="text-xs text-destructive">{labels.errors.servicesRequired}</p>
            ) : null}

            <button
              type="button"
              onClick={addServiceRow}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-sm text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Plus aria-hidden="true" className="size-3.5" />
              {labels.addService}
            </button>
          </fieldset>

          <p className="text-sm text-muted-foreground">
            {labels.total}:{' '}
            <span className="font-medium tabular-nums text-gold-400">
              {formatInr(estimatedTotal)}
            </span>
            {estimatedTotal === 0 ? (
              <span className="mt-0.5 block text-xs">{labels.totalHint}</span>
            ) : null}
          </p>

          <div aria-live="polite">
            {formError ? (
              <p
                role="alert"
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {formError}
              </p>
            ) : null}
          </div>

          <div className="mt-1 flex items-center gap-2 border-t border-border/60 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:pointer-events-none disabled:opacity-50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {submitting
                ? labels.saving
                : mode === 'edit'
                  ? labels.save
                  : labels.create}
            </button>
            <button
              type="button"
              onClick={() => onClose({})}
              disabled={submitting}
              className="h-8 rounded-lg px-2.5 text-sm text-muted-foreground hover:text-foreground disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {labels.cancel}
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
