import { createId } from './ids'
import { parsePrice } from './money'
import type { Category, MenuItem } from '../types/models'

export type ImportResult = {
  categories: Category[]
  items: MenuItem[]
  importedCount: number
}

export function importCatalogText(
  text: string,
  currentCategories: Category[],
  currentItems: MenuItem[],
): ImportResult {
  const categories = [...currentCategories]
  const items = [...currentItems]
  let importedCount = 0

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  for (const line of lines) {
    const parts = line.split(/[;,\t]/).map((part) => part.trim())
    if (parts.length < 3) continue

    const [categoryName, itemName, priceRaw] = parts
    if (!categoryName || !itemName) continue
    if (categoryName.toLowerCase() === 'categoria') continue

    const price = parsePrice(priceRaw)
    if (price === null) continue

    let category = categories.find(
      (entry) => entry.name.toLowerCase() === categoryName.toLowerCase(),
    )

    if (!category) {
      category = {
        id: createId('cat'),
        name: categoryName,
        sortOrder: categories.length + 1,
      }
      categories.push(category)
    }

    const exists = items.some(
      (item) =>
        item.categoryId === category.id &&
        item.name.toLowerCase() === itemName.toLowerCase(),
    )
    if (exists) continue

    items.push({
      id: createId('item'),
      categoryId: category.id,
      name: itemName,
      price,
      extraIds: [],
    })
    importedCount += 1
  }

  return { categories, items, importedCount }
}
