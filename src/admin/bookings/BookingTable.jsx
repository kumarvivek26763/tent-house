import { useLanguage } from '@/i18n/useLanguage.js'
import { formatBookingAmount, formatEventDate, statusColor } from '@/services/bookingAdminAdapter.js'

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

function fallback(value) {
  return value ?? '—'
}

export default function BookingTable({
  bookings,
  statusLabels,
  onView,
}) {
  const { t } = useLanguage()

  return (
    <>
      <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">{t.admin.bookings.title}</caption>
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left">
              {[
                t.admin.bookings.table.bookingNumber,
                t.admin.bookings.table.customer,
                t.admin.bookings.table.eventType,
                t.admin.bookings.table.eventDate,
                t.admin.bookings.table.location,
                t.admin.bookings.table.amount,
                t.admin.bookings.table.status,
              ].map((label) => (
                <th key={label} scope="col" className="px-3 py-2.5 text-xs font-medium text-muted-foreground">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => {
              const name = booking.customerName ?? t.admin.bookings.statuses.unknown
              return (
                <tr key={booking.id ?? booking.bookingNumber} className="border-b border-border/60 last:border-b-0">
                  <td className="max-w-48 px-3 py-2.5">
                    <p className="truncate font-medium tabular-nums text-foreground" title={booking.bookingNumber ?? undefined}>
                      {fallback(booking.bookingNumber)}
                    </p>
                  </td>
                  <td className="max-w-44 px-3 py-2.5">
                    <p className="truncate font-medium text-foreground" title={booking.customerName ?? undefined}>
                      {fallback(booking.customerName)}
                    </p>
                    {booking.customerPhone ? (
                      <p className="truncate text-xs tabular-nums text-muted-foreground" title={booking.customerPhone}>
                        {booking.customerPhone}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground">{fallback(booking.eventType)}</td>
                  <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                    {fallback(formatEventDate(booking.eventDate))}
                  </td>
                  <td className="max-w-40 px-3 py-2.5">
                    <span className="block truncate text-muted-foreground" title={booking.eventLocation ?? undefined}>
                      {fallback(booking.eventLocation)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-gold-400">
                    {fallback(formatBookingAmount(booking.totalAmount))}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={booking.status} label={statusLabels[booking.status] ?? booking.status} />
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onView(booking)}
                      className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      aria-label={t.admin.bookings.table.viewAria.replace('{number}', booking.bookingNumber ?? name)}
                    >
                      {t.admin.bookings.table.view}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ul className="space-y-2.5 md:hidden">
        {bookings.map((booking) => {
          const name = booking.customerName ?? t.admin.bookings.statuses.unknown
          return (
            <li
              key={booking.id ?? booking.bookingNumber}
              className="rounded-xl border border-border bg-card p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium tabular-nums text-foreground">
                    {fallback(booking.bookingNumber)}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-foreground">
                    {fallback(booking.customerName)}
                  </p>
                </div>
                <StatusBadge status={booking.status} label={statusLabels[booking.status] ?? booking.status} />
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                <div className="min-w-0">
                  <dt className="text-muted-foreground">{t.admin.bookings.table.eventType}</dt>
                  <dd className="truncate text-foreground">{fallback(booking.eventType)}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">{t.admin.bookings.table.eventDate}</dt>
                  <dd className="truncate tabular-nums text-foreground">
                    {fallback(formatEventDate(booking.eventDate))}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">{t.admin.bookings.table.amount}</dt>
                  <dd className="truncate tabular-nums text-gold-400">
                    {fallback(formatBookingAmount(booking.totalAmount))}
                  </dd>
                </div>
                <div className="col-span-2 min-w-0">
                  <dt className="text-muted-foreground">{t.admin.bookings.table.location}</dt>
                  <dd className="truncate text-foreground">{fallback(booking.eventLocation)}</dd>
                </div>
              </dl>
              <div className="mt-2.5 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onView(booking)}
                  className="shrink-0 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-label={t.admin.bookings.table.viewAria.replace('{number}', booking.bookingNumber ?? name)}
                >
                  {t.admin.bookings.table.view}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
