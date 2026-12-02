import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useLanguage } from '@/i18n/useLanguage.js'
import {
  formatCount,
  formatDateTime,
  formatDate,
  formatInr,
  formatPercent,
  normalizeBookingAnalytics,
  normalizeBookingMonthly,
  normalizeBookingStatusCounts,
  normalizeCategoryBreakdown,
  normalizeCustomerAnalytics,
  normalizeExpenseSummary,
  normalizeInventoryAnalytics,
  normalizeLowStockItems,
  normalizeProfitLoss,
  normalizeRecentActivity,
  normalizeRecentCustomers,
  normalizeRevenueSummary,
  normalizeUpcomingBookings,
  summarizeSeries,
} from '@/services/dashboardAdapter.js'
import { useDashboardData } from './useDashboardData.js'
import RangeControls from './RangeControls.jsx'
import { SectionCard, StatRow } from './SectionCard.jsx'
import { BarList, CountBarsChart, StackedBarsChart, TrendLineChart } from './charts.jsx'
import { CHART_COLORS } from './chartColors.js'

const STATUS_COLORS = {
  PENDING: CHART_COLORS[1],
  CONFIRMED: CHART_COLORS[0],
  COMPLETED: CHART_COLORS[2],
  CANCELLED: CHART_COLORS[3],
}

const ACTIVITY_ACCENTS = {
  BOOKING: 'bg-gold-400/15 text-gold-300',
  PAYMENT: 'bg-blush-400/15 text-blush-300',
  ENQUIRY: 'bg-saffron-400/15 text-saffron-400',
  EXPENSE: 'bg-magenta-400/15 text-magenta-400',
  INVOICE: 'bg-accent text-accent-foreground',
}

function KpiCard({ label, entry, valueOf, subline, hero = false }) {
  const { t } = useLanguage()
  const status = entry.status
  const value = status === 'ready' && entry.data ? valueOf(entry.data) : null

  return (
    <article
      className={`rounded-xl border bg-card p-4 ${hero ? 'border-gold-500/40' : 'border-border'}`}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      {status === 'loading' ? (
        <div aria-busy="true" className="mt-2 h-7 w-24 rounded-md bg-muted motion-safe:animate-pulse" />
      ) : status === 'error' ? (
        <p className="mt-2 text-lg font-semibold text-muted-foreground" title={t.admin.dashboard.unavailable}>
          —
        </p>
      ) : (
        <p
          className={`mt-0.5 text-2xl leading-tight tabular-nums text-foreground ${hero ? 'font-display text-3xl text-gold-400' : 'font-semibold'}`}
        >
          {value ?? '—'}
        </p>
      )}
      {subline && status === 'ready' ? (
        <p className="mt-1 text-xs text-muted-foreground">{subline(entry.data)}</p>
      ) : null}
    </article>
  )
}

function StatusBadge({ status, label }) {
  const color = STATUS_COLORS[status] ?? 'var(--border)'
  return (
    <span
      className="rounded-full border px-2 py-0.5 text-xs font-medium text-blush-200"
      style={{
        borderColor: color,
        background: `color-mix(in oklab, ${color} 18%, transparent)`,
      }}
    >
      {label}
    </span>
  )
}

export default function DashboardPage() {
  const { t } = useLanguage()
  const [rangeKey, setRangeKey] = useState('year')
  const [customRange, setCustomRange] = useState(null)
  const dash = useDashboardData({ rangeKey, customRange })
  const { entry, refresh } = dash

  const overviewEntry = entry('overview')
  const profitLossEntry = entry('profitLoss')
  const revenueEntry = entry('revenue')
  const expensesEntry = entry('expenses')
  const categoryEntry = entry('expenseCategories')

  const profitLoss = normalizeProfitLoss(profitLossEntry.data)
  const revenue = normalizeRevenueSummary(revenueEntry.data)
  const expenses = normalizeExpenseSummary(expensesEntry.data)
  const categories = normalizeCategoryBreakdown(categoryEntry.data)
  const bookingAnalytics = normalizeBookingAnalytics(entry('bookings').data)
  const statusCounts = normalizeBookingStatusCounts(entry('bookingStatus').data)
  const bookingMonthly = normalizeBookingMonthly(entry('bookingMonthly').data)
  const upcoming = normalizeUpcomingBookings(entry('upcomingBookings').data)
  const customers = normalizeCustomerAnalytics(entry('customers').data)
  const recentCustomers = normalizeRecentCustomers(entry('recentCustomers').data).slice(0, 8)
  const inventory = normalizeInventoryAnalytics(entry('inventory').data)
  const lowStock = normalizeLowStockItems(entry('lowStock').data)
  const activity = normalizeRecentActivity(entry('activity').data)

  const revenueSummary = summarizeSeries(revenue.points)
  const periodLabel = customRange
    ? `${formatDate(customRange.startDate)} – ${formatDate(customRange.endDate)}`
    : t.admin.dashboard.range.presets[rangeKey]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-wide text-foreground">
            {t.admin.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.admin.dashboard.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {t.admin.dashboard.range.showingLabel}: {periodLabel}
          </span>
          <button
            type="button"
            onClick={refresh}
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm text-foreground hover:bg-accent focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <RefreshCw aria-hidden="true" className="size-3.5" />
            {t.admin.dashboard.refresh}
          </button>
        </div>
      </div>

      <RangeControls
        rangeKey={rangeKey}
        onRangeKeyChange={setRangeKey}
        customRange={customRange}
        onCustomRangeChange={setCustomRange}
        revenuePeriod={dash.revenuePeriod}
        onRevenuePeriodChange={dash.setRevenuePeriod}
        expensePeriod={dash.expensePeriod}
        onExpensePeriodChange={dash.setExpensePeriod}
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          hero
          label={t.admin.dashboard.kpi.operatingProfit}
          entry={profitLossEntry}
          valueOf={(data) => formatInr(data.netOperatingProfit)}
          subline={(data) =>
            `${formatInr(data.cashReceivedRevenue)} – ${formatInr(data.paidBusinessExpenses)}`
          }
        />
        <KpiCard
          label={t.admin.dashboard.kpi.receivedRevenue}
          entry={overviewEntry}
          valueOf={(data) => formatInr(data.paidRevenue)}
          subline={(data) => `${t.admin.dashboard.kpi.pendingPayments}: ${formatInr(data.pendingPayments)}`}
        />
        <KpiCard
          label={t.admin.dashboard.kpi.paidExpenses}
          entry={profitLossEntry}
          valueOf={(data) => formatInr(data.paidBusinessExpenses)}
          subline={(data) => `${t.admin.dashboard.kpi.unpaidExpenses}: ${formatInr(data.unpaidBusinessExpenses)}`}
        />
        <KpiCard
          label={t.admin.dashboard.kpi.totalBookings}
          entry={overviewEntry}
          valueOf={(data) => formatCount(data.totalBookings)}
          subline={(data) =>
            t.admin.dashboard.kpi.bookingSplit
              .replace('{confirmed}', formatCount(data.confirmedBookings))
              .replace('{completed}', formatCount(data.completedBookings))
          }
        />
        <KpiCard
          label={t.admin.dashboard.kpi.pendingEnquiries}
          entry={overviewEntry}
          valueOf={(data) => formatCount(data.pendingEnquiries)}
          subline={() => t.admin.dashboard.kpi.followUpNote}
        />
        <KpiCard
          label={t.admin.dashboard.kpi.customers}
          entry={entry('customers')}
          valueOf={(data) => formatCount(data.totalCustomers)}
          subline={(data) => `${t.admin.dashboard.kpi.repeatCustomers}: ${formatCount(data.repeatCustomers)}`}
        />
        <KpiCard
          label={t.admin.dashboard.kpi.outstandingInvoices}
          entry={overviewEntry}
          valueOf={(data) => formatInr(data.outstandingInvoiceAmount)}
          subline={(data) => `${t.admin.dashboard.kpi.invoicesIssued}: ${formatCount(data.totalInvoices)}`}
        />
        <KpiCard
          label={t.admin.dashboard.kpi.lowStockItems}
          entry={overviewEntry}
          valueOf={(data) => formatCount(data.inventoryLowStockItems)}
          subline={(data) => `${t.admin.dashboard.kpi.inventoryItems}: ${formatCount(data.totalInventoryItems)}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <SectionCard
          title={t.admin.dashboard.revenue.title}
          subtitle={`${t.admin.dashboard.range.showingLabel}: ${periodLabel}`}
          status={revenueEntry.status}
          error={revenueEntry.error}
          retry={refresh}
          isEmpty={revenueEntry.status === 'ready' && revenue.points.length === 0}
          emptyMessage={t.admin.dashboard.revenue.empty}
          className="lg:col-span-7"
        >
          <TrendLineChart
            points={revenue.points}
            period={revenue.period}
            ariaLabel={`${t.admin.dashboard.revenue.title}. ${t.admin.dashboard.chartAria.totalAny.replace('{count}', String(revenue.points.length))} — ${formatInr(revenue.totalRevenue)}${revenueSummary.peak ? `, ${t.admin.dashboard.chartAria.peakAny.replace('{label}', String(revenueSummary.peak.label ?? ''))}` : ''}`}
          />
          <dl className="mt-3 grid grid-cols-2 gap-x-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted-foreground">{t.admin.dashboard.revenue.total}</dt>
              <dd className="text-sm font-semibold tabular-nums text-foreground">
                {formatInr(revenue.totalRevenue)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t.admin.dashboard.revenue.paymentCount}</dt>
              <dd className="text-sm font-semibold tabular-nums text-foreground">
                {formatCount(revenue.paymentCount)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t.admin.dashboard.revenue.buckets}</dt>
              <dd className="text-sm font-semibold tabular-nums text-foreground">
                {formatCount(revenue.points.length)}
              </dd>
            </div>
          </dl>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.expenses.title}
          subtitle={`${t.admin.dashboard.range.showingLabel}: ${periodLabel}`}
          status={expensesEntry.status}
          error={expensesEntry.error}
          retry={refresh}
          isEmpty={expensesEntry.status === 'ready' && expenses.points.length === 0}
          emptyMessage={t.admin.dashboard.expenses.empty}
          className="lg:col-span-5"
        >
          <StackedBarsChart
            points={expenses.points}
            period={expenses.period}
            ariaLabel={`${t.admin.dashboard.expenses.title}. ${t.admin.dashboard.chartAria.overBuckets.replace('{count}', String(expenses.points.length))}`}
          />
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-primary" aria-hidden="true" />
              {t.admin.dashboard.expenses.paid}
            </span>
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-sm border border-gold-500/60"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, var(--color-gold-500) 0 1.5px, transparent 1.5px 4px)',
                }}
              />
              {t.admin.dashboard.expenses.pending}
            </span>
            <span>
              {t.admin.dashboard.revenue.total}: {formatInr(expenses.totalPaid)} /{' '}
              {formatInr(expenses.totalPending)}
            </span>
          </div>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.categories.title}
          subtitle={t.admin.dashboard.categories.subtitle}
          status={categoryEntry.status}
          error={categoryEntry.error}
          retry={refresh}
          isEmpty={categoryEntry.status === 'ready' && categories.length === 0}
          emptyMessage={t.admin.dashboard.categories.empty}
          className="lg:col-span-7"
        >
          <BarList
            items={categories.map((row) => ({
              key: row.category ?? 'unknown',
              label: row.category ?? t.admin.dashboard.categories.unknown,
              value: row.totalAmount,
              count: row.expenseCount,
            }))}
            colorFor={() => CHART_COLORS[4]}
          />
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.pnl.title}
          subtitle={`${t.admin.dashboard.range.showingLabel}: ${periodLabel}`}
          status={profitLossEntry.status}
          error={profitLossEntry.error}
          retry={refresh}
          isEmpty={false}
          className="lg:col-span-5"
        >
          <dl>
            <StatRow
              label={t.admin.dashboard.pnl.received}
              value={formatInr(profitLoss.cashReceivedRevenue)}
              valueClass="text-gold-400"
            />
            <StatRow
              label={t.admin.dashboard.pnl.paidExpenses}
              value={formatInr(profitLoss.paidBusinessExpenses)}
              valueClass="text-magenta-400"
            />
            <StatRow
              label={t.admin.dashboard.pnl.operatingProfit}
              value={formatInr(profitLoss.netOperatingProfit)}
              valueClass={
                profitLoss.netOperatingProfit >= 0 ? 'text-gold-400' : 'text-magenta-400'
              }
            />
            <StatRow
              label={t.admin.dashboard.pnl.pendingCustomerPayments}
              value={formatInr(profitLoss.pendingCustomerPayments)}
            />
            <StatRow
              label={t.admin.dashboard.pnl.unpaidBusinessExpenses}
              value={formatInr(profitLoss.unpaidBusinessExpenses)}
            />
          </dl>
          <p className="mt-2 border-t border-border/60 pt-2 text-xs leading-snug text-muted-foreground" title={profitLoss.basis ?? undefined}>
            {profitLoss.basis ?? t.admin.dashboard.pnl.basisFallback}
          </p>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.bookings.trendTitle}
          subtitle={`${t.admin.dashboard.range.showingLabel}: ${periodLabel}`}
          status={entry('bookingMonthly').status}
          error={entry('bookingMonthly').error}
          retry={refresh}
          isEmpty={entry('bookingMonthly').status === 'ready' && bookingMonthly.length === 0}
          emptyMessage={t.admin.dashboard.bookings.empty}
          className="lg:col-span-5"
        >
          <CountBarsChart
            points={bookingMonthly}
            ariaLabel={`${t.admin.dashboard.bookings.trendTitle}. ${t.admin.dashboard.chartAria.overBuckets.replace('{count}', String(bookingMonthly.length))}`}
            valueFor={(point) => point.bookingCount}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            {t.admin.dashboard.bookings.totalInRange}: {formatCount(bookingMonthly.reduce((sum, row) => sum + row.bookingCount, 0))}
          </p>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.bookings.title}
          subtitle={t.admin.dashboard.bookings.subtitle}
          status={entry('bookings').status}
          error={entry('bookings').error}
          retry={refresh}
          isEmpty={entry('bookings').status === 'ready' && bookingAnalytics.totalBookings === 0}
          emptyMessage={t.admin.dashboard.bookings.empty}
          className="lg:col-span-4"
        >
          <div className="space-y-5">
            <BarList
              items={statusCounts.map((row) => ({
                key: row.status ?? 'unknown',
                label: t.admin.dashboard.statuses[row.status] ?? row.status,
                value: row.count,
              }))}
              valueFormatter={formatCount}
              colorFor={(item) => STATUS_COLORS[item.key]}
            />
            <div>
              <p className="mb-2 text-xs text-muted-foreground">
                {t.admin.dashboard.bookings.popularServices}
              </p>
              <BarList
                items={bookingAnalytics.popularServices.map((service) => ({
                  key: String(
                  service.serviceId ?? service.serviceName ?? `${service.category}-${service.bookingCount}`,
                ),
                  label: service.serviceName ?? t.admin.dashboard.categories.unknown,
                  value: service.bookingCount,
                }))}
                valueFormatter={(value) => formatCount(value)}
                colorFor={() => CHART_COLORS[2]}
                emptyMessage={t.admin.dashboard.bookings.popularServicesEmpty}
              />
            </div>
            <p className="border-t border-border/60 pt-2 text-xs text-muted-foreground">
              {t.admin.dashboard.bookings.totalValue}: {formatInr(bookingAnalytics.totalBookingValue)}
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.customers.title}
          subtitle={t.admin.dashboard.customers.subtitle}
          status={entry('customers').status}
          error={entry('customers').error}
          retry={refresh}
          isEmpty={entry('customers').status === 'ready' && customers.newCustomersByMonth.length === 0}
          emptyMessage={t.admin.dashboard.customers.empty}
          className="lg:col-span-3"
        >
          <dl className="mb-4 space-y-2">
            <div>
              <dt className="text-xs text-muted-foreground">{t.admin.dashboard.kpi.repeatCustomers}</dt>
              <dd className="text-lg font-semibold tabular-nums text-foreground">
                {formatPercent(customers.repeatCustomerRate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">
                {t.admin.dashboard.customers.newThisMonth}
              </dt>
              <dd className="text-lg font-semibold tabular-nums text-foreground">
                {formatCount(customers.newCustomersThisMonth)}
              </dd>
            </div>
          </dl>
          <CountBarsChart
            points={customers.newCustomersByMonth}
            ariaLabel={`${t.admin.dashboard.customers.monthlyTitle}. ${t.admin.dashboard.chartAria.overBuckets.replace('{count}', String(customers.newCustomersByMonth.length))}`}
            color={CHART_COLORS[2]}
          />
          <div className="mt-3 border-t border-border/60 pt-2">
            <p className="mb-1.5 text-xs text-muted-foreground">
              {t.admin.dashboard.customers.recentHeading}
            </p>
            <ul>
              {recentCustomers.map((row) => (
                <li
                  key={row.id ?? row.phone ?? row.name ?? `customer-${row.createdAt}`}
                  className="flex items-baseline justify-between gap-2 py-1 text-sm"
                >
                  <span className="min-w-0 truncate text-foreground">{row.name ?? '—'}</span>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {formatDate(row.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.upcoming.title}
          subtitle={t.admin.dashboard.upcoming.subtitle}
          status={entry('upcomingBookings').status}
          error={entry('upcomingBookings').error}
          retry={refresh}
          isEmpty={entry('upcomingBookings').status === 'ready' && upcoming.length === 0}
          emptyMessage={t.admin.dashboard.upcoming.empty}
          className="lg:col-span-7"
        >
          <ul className="divide-y divide-border/60">
            {upcoming.map((row, index) => (
              <li key={`${row.id ?? row.bookingNumber ?? row.customerName ?? 'booking'}-${index}`} className="py-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <span className="font-medium text-foreground">{row.customerName ?? '—'}</span>
                  <span className="text-sm tabular-nums text-blush-300">
                    {formatDate(row.eventDate)}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                  <span className="truncate">
                    {row.bookingNumber}
                    {row.eventType ? ` · ${row.eventType}` : ''}
                    {row.eventLocation ? ` · ${row.eventLocation}` : ''}
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusBadge status={row.status} label={t.admin.dashboard.statuses[row.status] ?? row.status} />
                    <span className="tabular-nums">{formatInr(row.totalAmount)}</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.activity.title}
          subtitle={t.admin.dashboard.activity.subtitle}
          status={entry('activity').status}
          error={entry('activity').error}
          retry={refresh}
          isEmpty={entry('activity').status === 'ready' && activity.length === 0}
          emptyMessage={t.admin.dashboard.activity.empty}
          className="lg:col-span-5"
        >
          <ol className="space-y-2.5">
            {activity.map((row, index) => (
              <li key={`${row.referenceNumber ?? row.type}-${row.occurredAt ?? ''}-${index}`} className="flex gap-3">
                <span
                  className={`mt-0.5 h-fit shrink-0 rounded-full px-2 py-0.5 text-[11px] ${ACTIVITY_ACCENTS[row.type] ?? 'bg-muted text-muted-foreground'}`}
                >
                  {t.admin.dashboard.activityTypes[row.type] ?? row.type}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm text-foreground" title={row.description ?? undefined}>
                    {row.description ?? '—'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(row.occurredAt)}
                    {row.referenceNumber ? ` · ${row.referenceNumber}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.inventory.title}
          subtitle={t.admin.dashboard.inventory.subtitle}
          status={entry('inventory').status}
          error={entry('inventory').error}
          retry={refresh}
          isEmpty={entry('inventory').status === 'ready' && inventory.totalItems === 0}
          emptyMessage={t.admin.dashboard.inventory.empty}
          className="lg:col-span-5"
        >
          <dl>
            <StatRow label={t.admin.dashboard.inventory.totalItems} value={formatCount(inventory.totalItems)} />
            <StatRow
              label={t.admin.dashboard.inventory.availableQuantity}
              value={formatCount(inventory.availableQuantity)}
              valueClass="text-gold-400"
            />
            <StatRow label={t.admin.dashboard.inventory.allocatedQuantity} value={formatCount(inventory.allocatedQuantity)} />
            <StatRow label={t.admin.dashboard.inventory.damagedQuantity} value={formatCount(inventory.damagedQuantity)} valueClass="text-magenta-400" />
            <StatRow label={t.admin.dashboard.inventory.lostQuantity} value={formatCount(inventory.lostQuantity)} valueClass="text-magenta-400" />
            <StatRow label={t.admin.dashboard.inventory.activeAllocations} value={formatCount(inventory.activeAllocations)} />
          </dl>
        </SectionCard>

        <SectionCard
          title={t.admin.dashboard.lowStock.title}
          subtitle={
            lowStock.length > 0
              ? t.admin.dashboard.lowStock.subtitleCount.replace('{count}', formatCount(lowStock.length))
              : t.admin.dashboard.lowStock.subtitle
          }
          status={entry('lowStock').status}
          error={entry('lowStock').error}
          retry={refresh}
          isEmpty={entry('lowStock').status === 'ready' && lowStock.length === 0}
          emptyMessage={t.admin.dashboard.lowStock.empty}
          className="lg:col-span-7"
        >
          <ul className="divide-y divide-border/60">
            {lowStock.map((row) => (
              <li key={row.id ?? row.name} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2.5">
                <span className="text-sm text-foreground">
                  {row.name ?? '—'}
                  {row.category ? <span className="text-muted-foreground"> · {row.category}</span> : null}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  <span className={row.availableQuantity === 0 ? 'font-semibold text-magenta-400' : 'font-semibold text-saffron-400'}>
                    {formatCount(row.availableQuantity)}
                  </span>
                  {' / '}
                  {formatCount(row.lowStockThreshold)}
                  {row.unit ? ` ${row.unit}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  )
}
