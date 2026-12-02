const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const INR_DECIMAL_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
})

const INR_COMPACT_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const DATETIME_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'UTC',
})

const WEEKDAY_LABEL_DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

function toNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function formatInr(value, { decimals = false } = {}) {
  const amount = toNumber(value)
  if (amount === null) {
    return null
  }
  return (decimals ? INR_DECIMAL_FORMATTER : INR_FORMATTER).format(amount)
}

export function formatInrCompact(value) {
  const amount = toNumber(value)
  if (amount === null) {
    return null
  }
  return INR_COMPACT_FORMATTER.format(amount)
}

export function formatCount(value) {
  const count = toNumber(value)
  if (count === null) {
    return null
  }
  return new Intl.NumberFormat('en-IN').format(count)
}

export function formatPercent(value, { decimals = 1 } = {}) {
  const percent = toNumber(value)
  if (percent === null) {
    return null
  }
  return `${percent.toFixed(decimals)}%`
}

export function formatDate(value) {
  if (!value) {
    return null
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return null
  }
  return DATE_FORMATTER.format(date)
}

export function formatDateTime(value) {
  if (!value) {
    return null
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return null
  }
  return DATETIME_FORMATTER.format(date)
}

export function formatWeekdayLabel(periodStart, periodEnd) {
  const start = periodStart ? new Date(periodStart) : null
  const end = periodEnd ? new Date(periodEnd) : null
  if (!start || Number.isNaN(start.getTime())) {
    return null
  }
  if (!end || Number.isNaN(end.getTime())) {
    return formatDate(periodStart)
  }
  if (start.getTime() === end.getTime()) {
    return WEEKDAY_LABEL_DATE_FORMATTER.format(start)
  }
  return `${WEEKDAY_LABEL_DATE_FORMATTER.format(start)}–${WEEKDAY_LABEL_DATE_FORMATTER.format(end)}`
}

function pad2(value) {
  return String(value).padStart(2, '0')
}

function isoFromParts(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`
}

export function todayIso() {
  const now = new Date()
  return isoFromParts(now.getFullYear(), now.getMonth(), now.getDate())
}

export function startOfWeekIso() {
  const now = new Date()
  const day = now.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset)
  return isoFromParts(monday.getFullYear(), monday.getMonth(), monday.getDate())
}

export function startOfMonthIso() {
  const now = new Date()
  return isoFromParts(now.getFullYear(), now.getMonth(), 1)
}

export function startOfYearIso() {
  const now = new Date()
  return isoFromParts(now.getFullYear(), 0, 1)
}

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && value === isoFromParts(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  )
}

export function normalizeOverview(raw) {
  const overview = raw ?? {}
  return {
    totalCustomers: toNumber(overview.totalCustomers) ?? 0,
    totalBookings: toNumber(overview.totalBookings) ?? 0,
    activeStaff: toNumber(overview.activeStaff) ?? 0,
    totalInventoryItems: toNumber(overview.totalInventoryItems) ?? 0,
    totalInvoices: toNumber(overview.totalInvoices) ?? 0,
    totalRevenue: toNumber(overview.totalRevenue),
    paidRevenue: toNumber(overview.paidRevenue),
    pendingPayments: toNumber(overview.pendingPayments),
    totalExpenses: toNumber(overview.totalExpenses),
    pendingExpenses: toNumber(overview.pendingExpenses),
    outstandingInvoiceAmount: toNumber(overview.outstandingInvoiceAmount),
    inventoryLowStockItems: toNumber(overview.inventoryLowStockItems) ?? 0,
    pendingEnquiries: toNumber(overview.pendingEnquiries) ?? 0,
    confirmedBookings: toNumber(overview.confirmedBookings) ?? 0,
    completedBookings: toNumber(overview.completedBookings) ?? 0,
  }
}

export function normalizeProfitLoss(raw) {
  const profitLoss = raw ?? {}
  return {
    startDate: profitLoss.startDate ?? null,
    endDate: profitLoss.endDate ?? null,
    cashReceivedRevenue: toNumber(profitLoss.cashReceivedRevenue),
    paidBusinessExpenses: toNumber(profitLoss.paidBusinessExpenses),
    netOperatingProfit: toNumber(profitLoss.netOperatingProfit),
    pendingCustomerPayments: toNumber(profitLoss.pendingCustomerPayments),
    unpaidBusinessExpenses: toNumber(profitLoss.unpaidBusinessExpenses),
    basis: typeof profitLoss.basis === 'string' ? profitLoss.basis : null,
  }
}

export function normalizeRevenueSummary(raw) {
  const summary = raw ?? {}
  const points = (Array.isArray(summary.data) ? summary.data : []).map((point) => ({
    label: typeof point?.label === 'string' ? point.label : null,
    periodStart: point?.periodStart ?? null,
    periodEnd: point?.periodEnd ?? null,
    amount: toNumber(point?.amount) ?? 0,
    count: toNumber(point?.count) ?? 0,
  }))
  return {
    period: typeof summary.period === 'string' ? summary.period.toLowerCase() : null,
    startDate: summary.startDate ?? null,
    endDate: summary.endDate ?? null,
    totalRevenue: toNumber(summary.totalRevenue),
    paymentCount: toNumber(summary.paymentCount) ?? 0,
    points,
  }
}

export function normalizeExpenseSummary(raw) {
  const summary = raw ?? {}
  const points = (Array.isArray(summary.data) ? summary.data : []).map((point) => ({
    label: typeof point?.label === 'string' ? point.label : null,
    periodStart: point?.periodStart ?? null,
    periodEnd: point?.periodEnd ?? null,
    paidAmount: toNumber(point?.paidAmount) ?? 0,
    pendingAmount: toNumber(point?.pendingAmount) ?? 0,
    totalAmount: toNumber(point?.totalAmount) ?? 0,
    expenseCount: toNumber(point?.expenseCount) ?? 0,
  }))
  return {
    period: typeof summary.period === 'string' ? summary.period.toLowerCase() : null,
    startDate: summary.startDate ?? null,
    endDate: summary.endDate ?? null,
    totalPaid: toNumber(summary.totalPaid),
    totalPending: toNumber(summary.totalPending),
    totalExpenses: toNumber(summary.totalExpenses),
    expenseCount: toNumber(summary.expenseCount) ?? 0,
    points,
  }
}

export function normalizeCategoryBreakdown(raw) {
  return (Array.isArray(raw) ? raw : []).map((row) => ({
    category: typeof row?.category === 'string' ? row.category : null,
    paidAmount: toNumber(row?.paidAmount) ?? 0,
    pendingAmount: toNumber(row?.pendingAmount) ?? 0,
    totalAmount: toNumber(row?.totalAmount) ?? 0,
    expenseCount: toNumber(row?.expenseCount) ?? 0,
  }))
}

export function normalizeBookingAnalytics(raw) {
  const analytics = raw ?? {}
  const popularServices = (Array.isArray(analytics.popularServices) ? analytics.popularServices : [])
    .map((service) => ({
      serviceId: service?.serviceId ?? null,
      serviceName: typeof service?.serviceName === 'string' ? service.serviceName : null,
      category: typeof service?.category === 'string' ? service.category : null,
      bookingCount: toNumber(service?.bookingCount) ?? 0,
      totalQuantity: toNumber(service?.totalQuantity) ?? 0,
      totalValue: toNumber(service?.totalValue),
    }))
  return {
    totalBookings: toNumber(analytics.totalBookings) ?? 0,
    pendingBookings: toNumber(analytics.pendingBookings) ?? 0,
    confirmedBookings: toNumber(analytics.confirmedBookings) ?? 0,
    completedBookings: toNumber(analytics.completedBookings) ?? 0,
    cancelledBookings: toNumber(analytics.cancelledBookings) ?? 0,
    totalBookingValue: toNumber(analytics.totalBookingValue),
    popularServices,
  }
}

export function normalizeBookingMonthly(raw) {
  return (Array.isArray(raw) ? raw : []).map((row) => ({
    label: typeof row?.label === 'string' ? row.label : null,
    periodStart: row?.periodStart ?? null,
    periodEnd: row?.periodEnd ?? null,
    bookingCount: toNumber(row?.bookingCount) ?? 0,
    totalValue: toNumber(row?.totalValue),
  }))
}

export function normalizeBookingStatusCounts(raw) {
  return (Array.isArray(raw) ? raw : []).map((row) => ({
    status: typeof row?.status === 'string' ? row.status : null,
    count: toNumber(row?.count) ?? 0,
  }))
}

export function normalizeUpcomingBookings(raw) {
  return (Array.isArray(raw) ? raw : []).map((row) => ({
    id: row?.id ?? null,
    bookingNumber: typeof row?.bookingNumber === 'string' ? row.bookingNumber : null,
    customerName: typeof row?.customerName === 'string' ? row.customerName : null,
    eventType: typeof row?.eventType === 'string' ? row.eventType : null,
    eventDate: row?.eventDate ?? null,
    eventLocation: typeof row?.eventLocation === 'string' ? row.eventLocation : null,
    status: typeof row?.status === 'string' ? row.status : null,
    totalAmount: toNumber(row?.totalAmount),
  }))
}

export function normalizeCustomerAnalytics(raw) {
  const analytics = raw ?? {}
  const newCustomersByMonth = (Array.isArray(analytics.newCustomersByMonth) ? analytics.newCustomersByMonth : [])
    .map((point) => ({
      label: typeof point?.label === 'string' ? point.label : null,
      periodStart: point?.periodStart ?? null,
      periodEnd: point?.periodEnd ?? null,
      count: toNumber(point?.count) ?? 0,
      amount: toNumber(point?.amount),
    }))
  return {
    totalCustomers: toNumber(analytics.totalCustomers) ?? 0,
    repeatCustomers: toNumber(analytics.repeatCustomers) ?? 0,
    repeatCustomerRate: toNumber(analytics.repeatCustomerRate),
    newCustomersThisMonth: toNumber(analytics.newCustomersThisMonth) ?? 0,
    newCustomersByMonth,
  }
}

export function normalizeRecentCustomers(raw) {
  return (Array.isArray(raw) ? raw : []).map((row) => ({
    id: row?.id ?? null,
    name: typeof row?.name === 'string' ? row.name : null,
    phone: typeof row?.phone === 'string' ? row.phone : null,
    createdAt: row?.createdAt ?? null,
  }))
}

export function normalizeInventoryAnalytics(raw) {
  const analytics = raw ?? {}
  return {
    totalItems: toNumber(analytics.totalItems) ?? 0,
    totalQuantity: toNumber(analytics.totalQuantity) ?? 0,
    availableQuantity: toNumber(analytics.availableQuantity) ?? 0,
    allocatedQuantity: toNumber(analytics.allocatedQuantity) ?? 0,
    damagedQuantity: toNumber(analytics.damagedQuantity) ?? 0,
    lostQuantity: toNumber(analytics.lostQuantity) ?? 0,
    lowStockItems: toNumber(analytics.lowStockItems) ?? 0,
    activeAllocations: toNumber(analytics.activeAllocations) ?? 0,
  }
}

export function normalizeLowStockItems(raw) {
  return (Array.isArray(raw) ? raw : []).map((row) => ({
    id: row?.id ?? null,
    name: typeof row?.name === 'string' ? row.name : null,
    category: typeof row?.category === 'string' ? row.category : null,
    availableQuantity: toNumber(row?.availableQuantity) ?? 0,
    lowStockThreshold: toNumber(row?.lowStockThreshold) ?? 0,
    unit: typeof row?.unit === 'string' ? row.unit : null,
  }))
}

export function normalizeRecentActivity(raw) {
  return (Array.isArray(raw) ? raw : []).map((row) => ({
    type: typeof row?.type === 'string' ? row.type : null,
    description: typeof row?.description === 'string' ? row.description : null,
    referenceId: row?.referenceId ?? null,
    referenceNumber: typeof row?.referenceNumber === 'string' ? row.referenceNumber : null,
    occurredAt: row?.occurredAt ?? null,
  }))
}

export function summarizeSeries(points, { valueKey = 'amount' } = {}) {
  const values = points.map((point) => point[valueKey] ?? 0)
  const total = values.reduce((sum, value) => sum + value, 0)
  const peak = points.reduce(
    (best, point) => ((point[valueKey] ?? 0) > (best?.[valueKey] ?? -1) ? point : best),
    null,
  )
  const active = points.filter((point) => (point[valueKey] ?? 0) > 0).length
  return { total, peak, active, length: points.length }
}
