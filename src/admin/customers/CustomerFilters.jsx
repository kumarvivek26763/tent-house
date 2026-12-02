import { useLanguage } from '@/i18n/useLanguage.js'

const DEFAULT_FILTERS = { search: '', sortBy: 'created-desc' }

const selectClass =
  'h-8 rounded-lg border border-border bg-background px-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export default function CustomerFilters({
  filters,
  onFiltersChange,
  shownCount,
  totalCount,
}) {
  const { t } = useLanguage()
  const labels = t.admin.customers.filters
  const isDefault = filters.search.trim() === '' && filters.sortBy === 'created-desc'

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-52 grow">
          <label htmlFor="customer-search" className="sr-only">
            {labels.search}
          </label>
          <input
            id="customer-search"
            type="search"
            value={filters.search}
            onChange={(event) => onFiltersChange({ ...filters, search: event.target.value })}
            placeholder={labels.search}
            className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>

        <div>
          <label htmlFor="customer-sort" className="sr-only">
            {labels.sort}
          </label>
          <select
            id="customer-sort"
            value={filters.sortBy}
            onChange={(event) => onFiltersChange({ ...filters, sortBy: event.target.value })}
            className={selectClass}
          >
            <option value="created-desc">{labels.sortOptions.createdDesc}</option>
            <option value="created-asc">{labels.sortOptions.createdAsc}</option>
            <option value="name-asc">{labels.sortOptions.nameAsc}</option>
            <option value="name-desc">{labels.sortOptions.nameDesc}</option>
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
