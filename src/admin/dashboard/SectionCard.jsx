import { ApiError } from '@/services/apiClient.js'
import { useLanguage } from '@/i18n/useLanguage.js'

export function SectionCard({ title, subtitle, actions, status = 'ready', error, retry, isEmpty, emptyMessage, children, className = '' }) {
  const { t } = useLanguage()

  return (
    <section
      className={`dash-card rounded-xl border border-border bg-card p-4 sm:p-5 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold tracking-wide text-foreground">{title}</h3>
          {subtitle ? (
            <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>

      {status === 'loading' ? (
        <div aria-busy="true" className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-4 rounded-md bg-muted motion-safe:animate-pulse"
              style={{ width: `${88 - index * 14}%` }}
            />
          ))}
          <div className="pt-1 text-sm text-muted-foreground">{t.admin.dashboard.loading}</div>
        </div>
      ) : status === 'error' ? (
        error instanceof ApiError && error.status === 403 ? (
          <p className="rounded-lg border border-border bg-muted px-3 py-2 text-sm text-muted-foreground">
            {t.admin.dashboard.denied}
          </p>
        ) : (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-3">
            <p className="text-sm text-destructive">{t.admin.dashboard.failed}</p>
            {retry ? (
              <button
                type="button"
                onClick={retry}
                className="mt-2 rounded-md border border-border px-2.5 py-1 text-sm text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {t.admin.dashboard.retry}
              </button>
            ) : null}
          </div>
        )
      ) : isEmpty ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
          {emptyMessage ?? t.admin.dashboard.empty}
        </p>
      ) : (
        children
      )}
    </section>
  )
}

export function StatRow({ label, value, valueClass = 'text-foreground' }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 py-2 last:border-b-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`text-sm font-semibold tabular-nums ${valueClass}`}>{value}</span>
    </div>
  )
}
