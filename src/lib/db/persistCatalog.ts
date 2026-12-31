import type { Category, Extra, MenuItem } from '../../types/models'
import { getSupabase } from '../supabase'

export async function persistCategory(category: Category): Promise<void> {
  const { error } = await getSupabase().from('categories').upsert({
    id: category.id,
    name: category.name,
    sort_order: category.sortOrder,
  })
  if (error) throw error
}

export async function persistDeleteCategory(categoryId: string): Promise<void> {
  const { error } = await getSupabase().from('categories').delete().eq('id', categoryId)
  if (error) throw error
}

export async function persistItem(item: MenuItem): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('menu_items').upsert({
    id: item.id,
    category_id: item.categoryId,
    name: item.name,
    price: item.price,
  })
  if (error) throw error

  const clear = await supabase.from('menu_item_extras').delete().eq('menu_item_id', item.id)
  if (clear.error) throw clear.error

  if (item.extraIds.length === 0) return

  const links = await supabase.from('menu_item_extras').insert(
    item.extraIds.map((extraId) => ({
      menu_item_id: item.id,
      extra_id: extraId,
    })),
  )
  if (links.error) throw links.error
}

export async function persistDeleteItem(itemId: string): Promise<void> {
  const { error } = await getSupabase().from('menu_items').delete().eq('id', itemId)
  if (error) throw error
}

export async function persistExtra(extra: Extra, itemIds: string[]): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('extras').upsert(extra)
  if (error) throw error

  if (itemIds.length === 0) return

  const links = await supabase.from('menu_item_extras').upsert(
    itemIds.map((itemId) => ({
      menu_item_id: itemId,
      extra_id: extra.id,
    })),
  )
  if (links.error) throw links.error
}

export async function persistDeleteExtra(extraId: string): Promise<void> {
  const { error } = await getSupabase().from('extras').delete().eq('id', extraId)
  if (error) throw error
}

export async function persistCatalog(categories: Category[], items: MenuItem[]): Promise<void> {
  for (const category of categories) {
    await persistCategory(category)
  }
  for (const item of items) {
    await persistItem(item)
  }
}
