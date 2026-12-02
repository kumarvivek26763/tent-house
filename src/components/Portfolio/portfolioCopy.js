export function getPortfolioCopy(item, t) {
  const localized =
    item.copyKey === undefined
      ? null
      : t.portfolio.items?.[item.copyKey] ?? null

  return {
    title: localized?.title || item.title || t.portfolio.untitled,
    description: localized?.description || item.description || '',
  }
}

export function getPortfolioCategoryLabel(item, t) {
  return t.portfolio.categories?.[item.category] ?? item.category
}

export function getPortfolioKind(item, t) {
  if (item.type !== 'video') return t.portfolio.kindPhoto
  return item.isDemoVideo ? t.portfolio.demoVideo : t.portfolio.kindVideo
}
