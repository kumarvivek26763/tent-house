import { useLanguage } from '@/i18n/useLanguage.js'
import { formatDate } from '@/services/customerAdminAdapter.js'

function fallback(value) {
  return value ?? '—'
}

export default function CustomerTable({ customers, onView }) {
  const { t } = useLanguage()
  const labels = t.admin.customers.table

  const viewAria = (customer) =>
    labels.viewAria.replace('{name}', customer.name ?? t.admin.customers.statuses.unknown)

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">{t.admin.customers.title}</caption>
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left">
              {[labels.customer, labels.phone, labels.email, labels.address, labels.added].map(
                (label) => (
                  <th
                    key={label}
                    scope="col"
                    className="px-3 py-2.5 text-xs font-medium text-muted-foreground"
                  >
                    {label}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr
                key={customer.id ?? `${customer.name}-${customer.phone}`}
                className="border-b border-border/60 last:border-b-0"
              >
                <td className="max-w-44 px-3 py-2.5">
                  <p
                    className="truncate font-medium text-foreground"
                    title={customer.name ?? undefined}
                  >
                    {fallback(customer.name)}
                  </p>
                </td>
                <td className="px-3 py-2.5 tabular-nums text-blush-200">
                  {fallback(customer.phone)}
                </td>
                <td className="max-w-48 px-3 py-2.5">
                  <span
                    className="block truncate text-muted-foreground"
                    title={customer.email ?? undefined}
                  >
                    {fallback(customer.email)}
                  </span>
                </td>
                <td className="max-w-56 px-3 py-2.5">
                  <span
                    className="block truncate text-muted-foreground"
                    title={customer.address ?? undefined}
                  >
                    {fallback(customer.address)}
                  </span>
                </td>
                <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                  {fallback(formatDate(customer.createdAt))}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => onView(customer)}
                    className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    aria-label={viewAria(customer)}
                  >
                    {labels.view}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-2.5 md:hidden">
        {customers.map((customer) => (
          <li
            key={customer.id ?? `${customer.name}-${customer.phone}`}
            className="rounded-xl border border-border bg-card p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 truncate font-medium text-foreground">
                {fallback(customer.name)}
              </p>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {fallback(formatDate(customer.createdAt))}
              </span>
            </div>
            <p className="mt-0.5 tabular-nums text-sm text-blush-200">{fallback(customer.phone)}</p>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">
              {fallback(customer.email)}
            </p>
            {customer.address ? (
              <p className="mt-0.5 truncate text-xs text-muted-foreground" title={customer.address}>
                {customer.address}
              </p>
            ) : null}
            <div className="mt-2.5 text-right">
              <button
                type="button"
                onClick={() => onView(customer)}
                className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label={viewAria(customer)}
              >
                {labels.view}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
