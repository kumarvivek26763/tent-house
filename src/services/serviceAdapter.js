export const SERVICE_IMAGE_FALLBACK = '/services/tent-canopy-day.jpg'

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

function toTrimmedString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function toSafeImageUrl(value) {
  const url = toTrimmedString(value)
  if (!url) return null
  if (url.startsWith('/')) return url

  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? url
      : null
  } catch {
    return null
  }
}

function toSafeAmount(value) {
  if (value === null || value === undefined || value === '') return null

  const amount = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(amount) && amount >= 0 ? amount : null
}

export function formatServicePrice(value) {
  const amount = toSafeAmount(value)
  return amount === null ? null : inrFormatter.format(amount)
}

export function formatServiceCategory(value) {
  const category = toTrimmedString(value)
  if (!category) return null

  return category
    .toLowerCase()
    .replace(/(^|\s)\S/g, (character) => character.toUpperCase())
}

export function adaptService(service, index = 0) {
  return {
    id: String(service.id),
    index: String(index + 1).padStart(2, '0'),
    title: toTrimmedString(service.name),
    description: toTrimmedString(service.description),
    category: formatServiceCategory(service.category),
    basePrice: toSafeAmount(service.basePrice),
    priceLabel: formatServicePrice(service.basePrice),
    image: toSafeImageUrl(service.imageUrl),
    gallery: [],
  }
}

export function adaptPublicServices(payload) {
  if (!Array.isArray(payload)) return []

  return payload
    .filter(
      (service) =>
        service &&
        typeof service === 'object' &&
        service.id !== null &&
        service.id !== undefined &&
        service.active === true,
    )
    .map((service, index) => adaptService(service, index))
}
