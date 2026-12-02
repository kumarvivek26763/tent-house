import { useLanguage } from '@/i18n/useLanguage.js'
import { formatCount, formatEventDate, statusColor } from '@/services/enquiryAdminAdapter.js'

export function StatusBadge({ status, label }) {
  const color = statusColor(status)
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

function servicesLabel(enquiry, t) {
  if (enquiry.services.length === 0) {
    return null
  }
  const names = enquiry.services
    .map((service) => service.name)
    .filter(Boolean)
  if (names.length === 0) {
    return t.admin.enquiries.table.servicesCount.replace('{count}', formatCount(enquiry.services.length))
  }
  return names.join(', ')
}

function fallback(value) {
  return value ?? '—'
}

export default function EnquiryTable({
  enquiries,
  statusLabels,
  onView,
}) {
  const { t } = useLanguage()

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">{t.admin.enquiries.title}</caption>
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left">
              {[
                t.admin.enquiries.table.customer,
                t.admin.enquiries.table.phone,
                t.admin.enquiries.table.eventType,
                t.admin.enquiries.table.eventDate,
                t.admin.enquiries.table.location,
                t.admin.enquiries.table.services,
                t.admin.enquiries.table.status,
                t.admin.enquiries.table.created,
              ].map((label) => (
                <th key={label} scope="col" className="px-3 py-2.5 text-xs font-medium text-muted-foreground">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {enquiries.map((enquiry) => {
              const name = enquiry.customerName ?? t.admin.enquiries.statuses.unknown
              return (
                <tr key={enquiry.id ?? `${name}-${enquiry.createdAt}`} className="border-b border-border/60 last:border-b-0">
                  <td className="max-w-44 px-3 py-2.5">
                    <p className="truncate font-medium text-foreground" title={enquiry.customerName ?? undefined}>
                      {fallback(enquiry.customerName)}
                    </p>
                    {enquiry.customerEmail ? (
                      <p className="truncate text-xs text-muted-foreground" title={enquiry.customerEmail}>
                        {enquiry.customerEmail}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-blush-200">{fallback(enquiry.customerPhone)}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{fallback(enquiry.eventType)}</td>
                  <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                    {fallback(formatEventDate(enquiry.eventDate))}
                  </td>
                  <td className="max-w-40 px-3 py-2.5">
                    <span className="block truncate text-muted-foreground" title={enquiry.eventLocation ?? undefined}>
                      {fallback(enquiry.eventLocation)}
                    </span>
                  </td>
                  <td className="max-w-48 px-3 py-2.5">
                    {(() => {
                      const label = servicesLabel(enquiry, t)
                      return label ? (
                        <span className="block truncate text-muted-foreground" title={label}>
                          {label}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )
                    })()}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={enquiry.status} label={statusLabels[enquiry.status] ?? enquiry.status} />
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                    {fallback(formatEventDate(enquiry.createdAt?.slice(0, 10)))}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onView(enquiry)}
                      className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      aria-label={
                        t.admin.enquiries.table.viewAria.replace(
                          '{name}',
                          enquiry.customerName ?? t.admin.enquiries.statuses.unknown,
                        )
                      }
                    >
                      {t.admin.enquiries.table.view}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-2.5 md:hidden">
        {enquiries.map((enquiry) => {
          const name = enquiry.customerName ?? t.admin.enquiries.statuses.unknown
          return (
            <li
              key={enquiry.id ?? `${name}-${enquiry.createdAt}`}
              className="rounded-xl border border-border bg-card p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{fallback(enquiry.customerName)}</p>
                  <p className="mt-0.5 tabular-nums text-sm text-blush-200">
                    {fallback(enquiry.customerPhone)}
                  </p>
                </div>
                <StatusBadge status={enquiry.status} label={statusLabels[enquiry.status] ?? enquiry.status} />
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                <div className="min-w-0">
                  <dt className="text-muted-foreground">{t.admin.enquiries.table.eventType}</dt>
                  <dd className="truncate text-foreground">{fallback(enquiry.eventType)}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">{t.admin.enquiries.table.eventDate}</dt>
                  <dd className="truncate tabular-nums text-foreground">
                    {fallback(formatEventDate(enquiry.eventDate))}
                  </dd>
                </div>
                <div className="col-span-2 min-w-0">
                  <dt className="text-muted-foreground">{t.admin.enquiries.table.location}</dt>
                  <dd className="truncate text-foreground">{fallback(enquiry.eventLocation)}</dd>
                </div>
              </dl>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="truncate text-xs text-muted-foreground">
                  {servicesLabel(enquiry, t) ?? '—'}
                </span>
                <button
                  type="button"
                  onClick={() => onView(enquiry)}
                  className="shrink-0 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-label={
                    t.admin.enquiries.table.viewAria.replace(
                      '{name}',
                      enquiry.customerName ?? t.admin.enquiries.statuses.unknown,
                    )
                  }
                >
                  {t.admin.enquiries.table.view}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
