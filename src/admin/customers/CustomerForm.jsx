import { useState } from 'react'
import { useLanguage } from '@/i18n/useLanguage.js'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet.jsx'
import {
  buildCustomerPayload,
  findDuplicatePhone,
  validateCustomerInput,
} from '@/services/customerAdminAdapter.js'

const EMPTY_VALUES = { name: '', phone: '', email: '', address: '' }

function fieldErrorText(field, code, t) {
  const formLabels = t.admin.customers.form
  if (code === 'server') {
    return formLabels.errors.server.replace('{field}', formLabels.fields[field])
  }
  if (code === 'required') {
    return formLabels.errors.required.replace('{field}', formLabels.fields[field])
  }
  if (code === 'too_long') {
    return formLabels.errors.tooLong.replace('{field}', formLabels.fields[field])
  }
  if (code === 'invalid_email') {
    return formLabels.errors.invalidEmail
  }
  return formLabels.errors.default
}

export default function CustomerForm({
  mode,
  customer,
  customers,
  onSubmit,
  onClose,
}) {
  const { t } = useLanguage()
  const labels = t.admin.customers.form

  const [values, setValues] = useState(() =>
    mode === 'edit' && customer
      ? {
          name: customer.name ?? '',
          phone: customer.phone ?? '',
          email: customer.email ?? '',
          address: customer.address ?? '',
        }
      : EMPTY_VALUES,
  )
  const [fieldErrors, setFieldErrors] = useState({})
  const [duplicate, setDuplicate] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function checkDuplicate(nextValues, excludeId) {
    setDuplicate(
      findDuplicatePhone(nextValues, customers, { excludeId }),
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) {
      return
    }

    const { errors, values: cleanValues } = validateCustomerInput(values)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})
    setFormError(null)
    setSubmitting(true)

    const { ok, errorCode, fieldErrors: serverFieldErrors } = await onSubmit({
      id: mode === 'edit' ? customer?.id ?? null : null,
      values: buildCustomerPayload(cleanValues),
    })
    setSubmitting(false)

    if (ok) {
      onClose({ saved: true })
      return
    }

    if (Object.keys(serverFieldErrors ?? {}).length > 0) {
      setFieldErrors(serverFieldErrors)
    } else {
      setFormError(t.admin.customers.errors[errorCode] ?? t.admin.customers.errors.default)
    }
  }

  return (
    <Sheet open onOpenChange={(open) => (!open && !submitting ? onClose({}) : undefined)}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto bg-card motion-reduce:transition-none sm:max-w-md"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle className="font-display text-xl font-semibold text-foreground">
            {mode === 'edit' ? t.admin.customers.form.editTitle : t.admin.customers.form.createTitle}
          </SheetTitle>
          <SheetDescription>
            {mode === 'edit'
              ? t.admin.customers.form.editSubtitle
              : t.admin.customers.form.createSubtitle}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4" noValidate>
          <div>
            <label htmlFor="customer-name" className="text-sm text-muted-foreground">
              {labels.fields.name}
            </label>
            <input
              id="customer-name"
              type="text"
              value={values.name}
              maxLength={100}
              onChange={(event) => update('name', event.target.value)}
              aria-invalid={fieldErrors.name ? 'true' : undefined}
              aria-describedby={fieldErrors.name ? 'customer-name-error' : undefined}
              className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            />
            {fieldErrors.name ? (
              <p id="customer-name-error" className="mt-1 text-xs text-destructive">
                {fieldErrorText('name', fieldErrors.name, t)}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="customer-phone" className="text-sm text-muted-foreground">
              {labels.fields.phone}
            </label>
            <input
              id="customer-phone"
              type="tel"
              inputMode="tel"
              value={values.phone}
              maxLength={15}
              onChange={(event) => {
                update('phone', event.target.value)
                checkDuplicate(
                  { ...values, phone: event.target.value },
                  mode === 'edit' ? customer?.id ?? null : null,
                )
              }}
              aria-invalid={fieldErrors.phone ? 'true' : undefined}
              aria-describedby={
                fieldErrors.phone
                  ? 'customer-phone-error'
                  : duplicate
                    ? 'customer-phone-duplicate'
                    : undefined
              }
              className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            />
            {fieldErrors.phone ? (
              <p id="customer-phone-error" className="mt-1 text-xs text-destructive">
                {fieldErrorText('phone', fieldErrors.phone, t)}
              </p>
            ) : duplicate ? (
              <p id="customer-phone-duplicate" className="mt-1 text-xs text-saffron-400">
                {t.admin.customers.form.duplicatePhone
                  .replace('{name}', duplicate.name ?? t.admin.customers.statuses.unknown)
                  .replace('{id}', String(duplicate.id ?? '—'))}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="customer-email" className="text-sm text-muted-foreground">
              {labels.fields.email}
            </label>
            <input
              id="customer-email"
              type="email"
              value={values.email}
              maxLength={150}
              onChange={(event) => update('email', event.target.value)}
              aria-invalid={fieldErrors.email ? 'true' : undefined}
              aria-describedby={fieldErrors.email ? 'customer-email-error' : undefined}
              className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            />
            {fieldErrors.email ? (
              <p id="customer-email-error" className="mt-1 text-xs text-destructive">
                {fieldErrorText('email', fieldErrors.email, t)}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="customer-address" className="text-sm text-muted-foreground">
              {labels.fields.address}
            </label>
            <textarea
              id="customer-address"
              value={values.address}
              rows={3}
              onChange={(event) => update('address', event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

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
