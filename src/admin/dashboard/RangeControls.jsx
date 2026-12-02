import { useState } from 'react'
import { useLanguage } from '@/i18n/useLanguage.js'
import { isValidIsoDate, startOfYearIso, todayIso } from '@/services/dashboardAdapter.js'
import { RANGE_KEYS, REVENUE_GRANULARITIES, EXPENSE_GRANULARITIES } from './useDashboardData.js'

const INPUT_CLASS =
  'h-8 w-auto rounded-lg border border-input bg-input/30 px-2 py-1 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50'

const SELECT_CLASS =
  'h-8 rounded-lg border border-input bg-input/30 px-2 py-1 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

function chipClass(active) {
  return [
    'rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
    active
      ? 'border-transparent bg-primary text-primary-foreground'
      : 'border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground',
  ].join(' ')
}

export default function RangeControls({
  rangeKey,
  onRangeKeyChange,
  customRange,
  onCustomRangeChange,
  revenuePeriod,
  onRevenuePeriodChange,
  expensePeriod,
  onExpensePeriodChange,
}) {
  const { t } = useLanguage()
  const [customError, setCustomError] = useState(null)

  const handleRangeKey = (key) => {
    setCustomError(null)
    onRangeKeyChange(key)
  }

  const handleCustomSubmit = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const startDate = String(form.get('startDate') ?? '')
    const endDate = String(form.get('endDate') ?? '')

    if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
      setCustomError(t.admin.dashboard.range.errors.required)
      return
    }
    if (startDate > endDate) {
      setCustomError(t.admin.dashboard.range.errors.order)
      return
    }

    setCustomError(null)
    onCustomRangeChange({ startDate, endDate })
  }

  const granularityDisabled = rangeKey === 'custom'

  return (
    <div className="dash-card flex flex-wrap items-end gap-x-5 gap-y-3 rounded-xl border border-border bg-card p-3 sm:p-4">
      <div
        role="group"
        aria-label={t.admin.dashboard.range.groupAria}
        className="flex flex-wrap items-center gap-2"
      >
        {RANGE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={rangeKey === key}
            onClick={() => handleRangeKey(key)}
            className={chipClass(rangeKey === key)}
          >
            {t.admin.dashboard.range.presets[key]}
          </button>
        ))}
      </div>

      {rangeKey === 'custom' ? (
        <form onSubmit={handleCustomSubmit} className="flex flex-wrap items-center gap-2">
          <label className="text-sm text-muted-foreground">
            <span className="sr-only">{t.admin.dashboard.range.start}</span>
            <input
              type="date"
              name="startDate"
              max={todayIso()}
              defaultValue={customRange?.startDate ?? startOfYearIso()}
              className={INPUT_CLASS}
            />
          </label>
          <span className="text-sm text-muted-foreground" aria-hidden="true">–</span>
          <label className="text-sm text-muted-foreground">
            <span className="sr-only">{t.admin.dashboard.range.end}</span>
            <input
              type="date"
              name="endDate"
              max={todayIso()}
              defaultValue={customRange?.endDate ?? todayIso()}
              className={INPUT_CLASS}
            />
          </label>
          <button
            type="submit"
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t.admin.dashboard.range.apply}
          </button>
          {customError ? (
            <p role="alert" className="w-full text-sm text-destructive">
              {customError}
            </p>
          ) : null}
        </form>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {t.admin.dashboard.range.revenueGranularity}
          <select
            value={revenuePeriod}
            onChange={(event) => onRevenuePeriodChange(event.target.value)}
            disabled={granularityDisabled}
            aria-disabled={granularityDisabled ? 'true' : undefined}
            className={SELECT_CLASS}
          >
            {REVENUE_GRANULARITIES.map((period) => (
              <option key={period} value={period}>
                {t.admin.dashboard.granularity[period]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {t.admin.dashboard.range.expenseGranularity}
          <select
            value={expensePeriod}
            onChange={(event) => onExpensePeriodChange(event.target.value)}
            disabled={granularityDisabled}
            aria-disabled={granularityDisabled ? 'true' : undefined}
            className={SELECT_CLASS}
          >
            {EXPENSE_GRANULARITIES.map((period) => (
              <option key={period} value={period}>
                {t.admin.dashboard.granularity[period]}
              </option>
            ))}
          </select>
        </label>

        {granularityDisabled ? (
          <span className="text-xs text-muted-foreground">
            {t.admin.dashboard.range.customDailyNote}
          </span>
        ) : null}
      </div>
    </div>
  )
}
