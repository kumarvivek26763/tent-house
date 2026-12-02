export const GALLERY_IMAGE_FALLBACK = '/services/event-hall.jpg'

const GALLERY_CATEGORY_LABELS = {
  WEDDING: 'Weddings',
  RECEPTION: 'Reception',
  BIRTHDAY: 'Birthday',
  ANNIVERSARY: 'Anniversary',
  ENGAGEMENT: 'Engagement',
  BABY_SHOWER: 'Baby Shower',
  CORPORATE: 'Corporate',
  OTHER: 'Other',
}

const PRESENTATION_RATIOS = [
  '3 / 4',
  '4 / 3',
  '1 / 1',
  '16 / 10',
  '2 / 3',
  '4 / 3',
  '3 / 4',
  '16 / 11',
]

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

export function formatGalleryCategory(value) {
  const category = toTrimmedString(value).toUpperCase()
  if (!category) return 'Other'
  if (GALLERY_CATEGORY_LABELS[category]) {
    return GALLERY_CATEGORY_LABELS[category]
  }

  return category
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/(^|\s)\S/g, (character) => character.toUpperCase())
}

export function adaptGalleryImage(image, index = 0) {
  const imageUrl = toSafeImageUrl(image.imageUrl)

  return {
    id: `gallery-${image.id}`,
    source: 'gallery',
    type: 'image',
    title: toTrimmedString(image.title),
    description: toTrimmedString(image.description),
    category: formatGalleryCategory(image.category),
    backendCategory: toTrimmedString(image.category).toUpperCase(),
    thumbnail: imageUrl,
    mediaUrl: imageUrl,
    featured: image.featured === true,
    displayOrder: Number.isFinite(image.displayOrder)
      ? image.displayOrder
      : null,
    ratio: PRESENTATION_RATIOS[index % PRESENTATION_RATIOS.length],
  }
}

export function adaptPublicGallery(payload) {
  if (!Array.isArray(payload)) return []

  return payload
    .filter(
      (image) =>
        image &&
        typeof image === 'object' &&
        image.id !== null &&
        image.id !== undefined &&
        image.published === true,
    )
    .map((image, index) => adaptGalleryImage(image, index))
}
