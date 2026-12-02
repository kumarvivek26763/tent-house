import { useLanguage } from '@/i18n/useLanguage.js'

const DEFAULT_FILTERS = { search: '', status: 'ALL', eventType: 'ALL', sortBy: 'created-desc' }

const selectClass =
  'h-8 rounded-lg border border-border bg-background px-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export default function BookingFilters({
  filters,
  onFiltersChange,
  eventTypes,
  statusLabels,
  shownCount,
  totalCount,
}) {
  const { t } = useLanguage()
  const labels = t.admin.bookings.filters
  const isDefault =
    filters.search.trim() === '' &&
    filters.status === 'ALL' &&
    filters.eventType === 'ALL' &&
    filters.sortBy === 'created-desc'

  const update = (patch) => onFiltersChange({ ...filters, ...patch })

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-52 grow">
          <label htmlFor="booking-search" className="sr-only">
            {labels.search}
          </label>
          <input
            id="booking-search"
            type="search"
            value={filters.search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder={labels.search}
            className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>

        <div>
          <label htmlFor="booking-status-filter" className="sr-only">
            {labels.status}
          </label>
          <select
            id="booking-status-filter"
            value={filters.status}
            onChange={(event) => update({ status: event.target.value })}
            className={selectClass}
          >
            <option value="ALL">{labels.allStatuses}</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="booking-type-filter" className="sr-only">
            {labels.eventType}
          </label>
          <select
            id="booking-type-filter"
            value={filters.eventType}
            onChange={(event) => update({ eventType: event.target.value })}
            className={selectClass}
          >
            <option value="ALL">{labels.allEventTypes}</option>
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="booking-sort" className="sr-only">
            {labels.sort}
          </label>
          <select
            id="booking-sort"
            value={filters.sortBy}
            onChange={(event) => update({ sortBy: event.target.value })}
            className={selectClass}
          >
            <option value="created-desc">{labels.sortOptions.createdDesc}</option>
            <option value="created-asc">{labels.sortOptions.createdAsc}</option>
            <option value="event-date-desc">{labels.sortOptions.eventDateDesc}</option>
            <option value="event-date-asc">{labels.sortOptions.eventDateAsc}</option>
            <option value="amount-desc">{labels.sortOptions.amountDesc}</option>
            <option value="amount-asc">{labels.sortOptions.amountAsc}</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => onFiltersChange(DEFAULT_FILTERS)}
          disabled={isDefault}
          className="h-8 rounded-lg border border-border px-2.5 text-sm text-foreground hover:bg-accent disabled:pointer-events-none disabled:opacity-50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {labels.clear}
        </button>
      </div>

      <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
        {labels.resultCount
          .replace('{shown}', String(shownCount))
          .replace('{total}', String(totalCount))}
      </p>
    </div>
  )
}
