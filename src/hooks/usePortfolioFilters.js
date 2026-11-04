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

  const filtered = useMemo(
    () =>
      category === 'All'
        ? items
        : items.filter((item) => item.category === category),
    [items, category],
  )

  return { category, setCategory, filtered }
}
