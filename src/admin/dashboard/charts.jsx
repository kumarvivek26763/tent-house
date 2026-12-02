import { useCallback, useId } from 'react'
import { formatInrCompact, formatCount } from '@/services/dashboardAdapter.js'
import { useLanguage } from '@/i18n/useLanguage.js'
import { GOLD, SAFFRON, CHART_COLORS } from './chartColors.js'

function niceCeiling(value) {
  if (value <= 0) {
    return 1
  }
  const magnitude = 10 ** Math.floor(Math.log10(value))
  for (const factor of [1, 2, 2.5, 5, 10]) {
    if (magnitude * factor >= value) {
      return magnitude * factor
    }
  }
  return magnitude * 10
}

function buildTicks(maxValue, stepCount = 4) {
  const top = niceCeiling(maxValue || 1)
  const steps = Array.from({ length: stepCount + 1 }, (_, index) => (top / stepCount) * index)
  return { top, steps }
}

function displayBucketLabel(point) {
  if (point?.periodStart) {
    const start = new Date(point.periodStart)
    if (!Number.isNaN(start.getTime())) {
      return { start }
    }
  }
  return null
}

function useBucketLabelFormatter() {
  const { t } = useLanguage()

  const labelFor = useCallback(
    function labelFor(point, period) {
      const dayLabelFormatter = new Intl.DateTimeFormat(t.admin.dashboard.locale, {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      })
      const monthLabelFormatter = new Intl.DateTimeFormat(t.admin.dashboard.locale, {
        month: 'short',
        year: '2-digit',
        timeZone: 'UTC',
      })

      const parsed = displayBucketLabel(point)
      if (!parsed) {
        return point?.label ?? ''
      }
      if (period === 'daily' || period === 'custom') {
        return dayLabelFormatter.format(parsed.start)
      }
      if (period === 'weekly' || period === 'yearly') {
        return point.label ?? ''
      }
      return monthLabelFormatter.format(parsed.start)
    },
    [t],
  )

  return labelFor
}

export function TrendLineChart({
  points,
  period,
  ariaLabel,
  height = 220,
  valueFor = (point) => point.amount,
  valueFormatter = formatInrCompact,
}) {
  const gradientId = useId()
  const labelFor = useBucketLabelFormatter()
  const width = 640
  const pad = { left: 54, right: 14, top: 14, bottom: 26 }

  const values = points.map(valueFor)
  const { top, steps } = buildTicks(Math.max(...values, 0))
  const innerWidth = width - pad.left - pad.right
  const innerHeight = height - pad.top - pad.bottom
  const xFor = (index) =>
    points.length === 1
      ? pad.left + innerWidth / 2
      : pad.left + (innerWidth / (points.length - 1)) * index
  const yFor = (value) => pad.top + innerHeight - (innerHeight * value) / top

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${xFor(index)},${yFor(valueFor(point))}`)
    .join(' ')
  const areaPath =
    points.length > 1
      ? `${linePath} L${xFor(points.length - 1)},${yFor(0)} L${xFor(0)},${yFor(0)} Z`
      : ''

  const labelEvery = Math.max(1, Math.ceil(points.length / 8))

  return (
    <svg
      role="img"
      aria-label={ariaLabel}
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
    >
      <title>{ariaLabel}</title>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GOLD} stopOpacity="0.28" />
          <stop offset="100%" stopColor={GOLD} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {steps.map((step) => (
        <g key={step}>
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={yFor(step)}
            y2={yFor(step)}
            stroke="var(--color-blush-200)"
            strokeOpacity="0.12"
            strokeDasharray={step === 0 ? undefined : '3 4'}
          />
          <text
            x={pad.left - 6}
            y={yFor(step) + 3}
            textAnchor="end"
            fontSize="10"
            style={{ fill: 'var(--muted-foreground)' }}
          >
            {valueFormatter(step)}
          </text>
        </g>
      ))}

      {points.map((point, index) =>
        index % labelEvery === 0 || index === points.length - 1 ? (
          <text
            key={`x-${point.label ?? index}`}
            x={xFor(index)}
            y={height - 6}
            textAnchor="middle"
            fontSize="10"
            style={{ fill: 'var(--muted-foreground)' }}
          >
            {labelFor(point, period)}
          </text>
        ) : null,
      )}

      {points.length === 1 ? (
        <circle cx={xFor(0)} cy={yFor(values[0])} r="4" fill={GOLD} />
      ) : (
        <>
          <path d={areaPath} fill={`url(#${gradientId})`} />
          <path d={linePath} fill="none" stroke={GOLD} strokeWidth="2" strokeLinejoin="round" />
        </>
      )}
      {points.map((point, index) => (
        <circle
          key={`dot-${point.label ?? index}`}
          cx={xFor(index)}
          cy={yFor(valueFor(point))}
          r="2.5"
          fill={GOLD}
        >
          <title>{`${labelFor(point, period)}: ${valueFormatter(valueFor(point))}`}</title>
        </circle>
      ))}
    </svg>
  )
}

export function StackedBarsChart({
  points,
  period,
  paidFor = (point) => point.paidAmount,
  pendingFor = (point) => point.pendingAmount,
  ariaLabel,
  height = 220,
}) {
  const labelFor = useBucketLabelFormatter()
  const width = 640
  const pad = { left: 54, right: 14, top: 14, bottom: 26 }

  const combined = points.map((point) => (paidFor(point) ?? 0) + (pendingFor(point) ?? 0))
  const { top, steps } = buildTicks(Math.max(...combined, 0))
  const innerWidth = width - pad.left - pad.right
  const innerHeight = height - pad.top - pad.bottom
  const stepWidth = innerWidth / Math.max(points.length, 1)
  const barWidth = Math.min(Math.max(stepWidth * 0.55, 6), 34)
  const yFor = (value) => pad.top + innerHeight - (innerHeight * value) / top

  const labelEvery = Math.max(1, Math.ceil(points.length / 8))
  const pendingPatternId = 'dash-hatch-pending'

  return (
    <svg
      role="img"
      aria-label={ariaLabel}
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
    >
      <title>{ariaLabel}</title>
      <defs>
        <pattern
          id={pendingPatternId}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="transparent" />
          <line x1="0" y1="0" x2="0" y2="6" stroke={GOLD} strokeWidth="2.2" strokeOpacity="0.75" />
        </pattern>
      </defs>

      {steps.map((step) => (
        <g key={step}>
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={yFor(step)}
            y2={yFor(step)}
            stroke="var(--color-blush-200)"
            strokeOpacity="0.12"
            strokeDasharray={step === 0 ? undefined : '3 4'}
          />
          <text
            x={pad.left - 6}
            y={yFor(step) + 3}
            textAnchor="end"
            fontSize="10"
            style={{ fill: 'var(--muted-foreground)' }}
          >
            {formatInrCompact(step)}
          </text>
        </g>
      ))}

      {points.map((point, index) => {
        const paid = paidFor(point) ?? 0
        const pending = pendingFor(point) ?? 0
        const x = pad.left + stepWidth * index + (stepWidth - barWidth) / 2
        const safeX = Math.min(
          Math.max(x, pad.left + 1),
          width - pad.right - Math.min(barWidth, innerWidth) - 1,
        )
        return (
          <g key={point.label ?? index}>
            {paid > 0 ? (
              <rect
                x={safeX}
                width={barWidth}
                y={yFor(paid)}
                height={yFor(0) - yFor(paid)}
                fill={GOLD}
                rx="2"
              >
                <title>{`${labelFor(point, period)}: ${formatInrCompact(paid)}`}</title>
              </rect>
            ) : null}
            {pending > 0 ? (
              <rect
                x={safeX}
                width={barWidth}
                y={yFor(pending)}
                height={yFor(0) - yFor(pending)}
                fill={`url(#${pendingPatternId})`}
                stroke={GOLD}
                strokeOpacity="0.35"
                rx="2"
              >
                <title>{`${labelFor(point, period)}: ${formatInrCompact(pending)}`}</title>
              </rect>
            ) : null}
          </g>
        )
      })}

      {points.map((point, index) =>
        index % labelEvery === 0 || index === points.length - 1 ? (
          <text
            key={`x-${point.label ?? index}`}
            x={Math.min(pad.left + stepWidth * (index + 0.5), width - pad.right)}
            y={height - 6}
            textAnchor="middle"
            fontSize="10"
            style={{ fill: 'var(--muted-foreground)' }}
          >
            {labelFor(point, period)}
          </text>
        ) : null,
      )}
    </svg>
  )
}

export function CountBarsChart({
  points,
  ariaLabel,
  valueFor = (point) => point.count,
  height = 180,
  color = SAFFRON,
}) {
  const labelFor = useBucketLabelFormatter()
  const width = 480
  const pad = { left: 10, right: 10, top: 16, bottom: 24 }

  const values = points.map(valueFor)
  const { top, steps } = buildTicks(Math.max(...values, 0))
  const innerWidth = width - pad.left - pad.right
  const innerHeight = height - pad.top - pad.bottom
  const stepWidth = innerWidth / Math.max(points.length, 1)
  const barWidth = Math.min(Math.max(stepWidth * 0.6, 6), 30)
  const yFor = (value) => pad.top + innerHeight - (innerHeight * value) / top

  const labelEvery = Math.max(1, Math.ceil(points.length / 7))

  return (
    <svg
      role="img"
      aria-label={ariaLabel}
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
    >
      <title>{ariaLabel}</title>
      {steps.map((step) =>
        step > 0 ? (
          <line
            key={step}
            x1={pad.left}
            x2={width - pad.right}
            y1={yFor(step)}
            y2={yFor(step)}
            stroke="var(--color-blush-200)"
            strokeOpacity="0.1"
            strokeDasharray="3 4"
          />
        ) : null,
      )}

      {points.map((point, index) => {
        const x = pad.left + stepWidth * index + (stepWidth - barWidth) / 2
        const safeX = Math.min(
          Math.max(x, pad.left),
          width - pad.right - Math.min(barWidth, innerWidth),
        )
        return (
          <g key={point.label ?? index}>
            <rect
              x={safeX}
              width={barWidth}
              y={yFor(valueFor(point))}
              height={yFor(0) - yFor(valueFor(point))}
              fill={color}
              rx="2"
            >
              <title>{`${labelFor(point, 'monthly')}: ${formatCount(valueFor(point))}`}</title>
            </rect>
            {index % labelEvery === 0 || index === points.length - 1 ? (
              <text
                x={Math.min(pad.left + stepWidth * (index + 0.5), width - pad.right)}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                style={{ fill: 'var(--muted-foreground)' }}
              >
                {labelFor(point, 'monthly')}
              </text>
            ) : null}
          </g>
        )
      })}
    </svg>
  )
}

export function BarList({ items, valueFormatter = formatInrCompact, emptyMessage, colorFor }) {
  const { t } = useLanguage()
  if (!items.length) {
    return (
      <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
        {emptyMessage ?? t.admin.dashboard.empty}
      </p>
    )
  }

  const max = Math.max(...items.map((item) => item.value ?? 0), 1)

  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.key}>
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="min-w-0 truncate text-foreground" title={item.label}>
              {item.label}
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-muted-foreground">
              {valueFormatter(item.value)}
            </span>
          </div>
          <div
            className="mt-1 h-2 overflow-hidden rounded-full bg-muted"
            role="img"
            aria-label={`${item.label}: ${valueFormatter(item.value)}`}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(((item.value ?? 0) / max) * 100, item.value > 0 ? 3 : 0)}%`,
                background: colorFor ? colorFor(item) : CHART_COLORS[0],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
