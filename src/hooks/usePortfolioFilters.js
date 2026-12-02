import { useMemo, useState } from 'react'

export const PORTFOLIO_CATEGORIES = [
  'All',
  'Weddings',
  'Tent Decoration',
  'Stage Decoration',
  'Lighting',
]

export default function usePortfolioFilters(items) {
  const [category, setCategory] = useState('All')

  const categories = useMemo(() => {
    const seen = new Set(PORTFOLIO_CATEGORIES)
    const dynamic = []

    items.forEach((item) => {
      if (item.category && !seen.has(item.category)) {
        seen.add(item.category)
        dynamic.push(item.category)
      }
    })

    return [...PORTFOLIO_CATEGORIES, ...dynamic]
  }, [items])

  const activeCategory = categories.includes(category) ? category : 'All'

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? items
        : items.filter((item) => item.category === activeCategory),
    [items, activeCategory],
  )

  return {
    categories,
    category: activeCategory,
    setCategory,
    filtered,
  }
}
