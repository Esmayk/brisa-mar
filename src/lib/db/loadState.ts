import {
  createInitialItems,
  createInitialTables,
  INITIAL_CATEGORIES,
  INITIAL_EXTRAS,
} from '../../data/catalog'
import type { AppState } from '../../types/models'
import { loadCurrentProfile } from '../auth/accounts'
import { getSupabase } from '../supabase'
import {
  mapCategory,
  mapExtra,
  mapItem,
  mapMember,
  mapOrder,
  mapOrderItem,
  mapTable,
  type CategoryRow,
  type ExtraRow,
  type MenuItemExtraRow,
  type MenuItemRow,
  type OrderItemRow,
  type OrderRow,
  type TableRow,
  type TeamRow,
} from './mappers'

export function emptyState(): AppState {
  return {
    categories: [],
    items: [],
    extras: [],
    tables: [],
    team: [],
    orders: [],
    nextOrderNumber: 1,
    activeMemberId: null,
  }
}

async function seedIfEmpty(): Promise<void> {
  const supabase = getSupabase()
  const profile = await loadCurrentProfile()
  if (profile?.role !== 'gerente') return

  const { count, error } = await supabase
    .from('categories')
    .select('id', { count: 'exact', head: true })

  if (error) throw error
  if ((count ?? 0) > 0) return

  const items = createInitialItems()
  const tables = createInitialTables()

  const categoryInsert = await supabase.from('categories').insert(
    INITIAL_CATEGORIES.map((category) => ({
      id: category.id,
      name: category.name,
      sort_order: category.sortOrder,
    })),
  )
  if (categoryInsert.error) throw categoryInsert.error

  const extraInsert = await supabase.from('extras').insert(INITIAL_EXTRAS)
  if (extraInsert.error) throw extraInsert.error

  const itemInsert = await supabase.from('menu_items').insert(
    items.map((item) => ({
      id: item.id,
      category_id: item.categoryId,
      name: item.name,
      price: item.price,
    })),
  )
  if (itemInsert.error) throw itemInsert.error

  const links = items.flatMap((item) =>
    item.extraIds.map((extraId) => ({
      menu_item_id: item.id,
      extra_id: extraId,
    })),
  )
  if (links.length > 0) {
    const linkInsert = await supabase.from('menu_item_extras').insert(links)
    if (linkInsert.error) throw linkInsert.error
  }

  const tableInsert = await supabase.from('dining_tables').insert(tables)
  if (tableInsert.error) throw tableInsert.error
}

export async function loadRemoteState(): Promise<AppState> {
  await seedIfEmpty()
  const supabase = getSupabase()

  const [
    categories,
    extras,
    items,
    itemExtras,
    tables,
    team,
    orders,
    orderItems,
  ] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('extras').select('*').order('name'),
    supabase.from('menu_items').select('*').order('name'),
    supabase.from('menu_item_extras').select('*'),
    supabase.from('dining_tables').select('*').order('number'),
    supabase.from('profiles').select('id, username, name, role, active').order('name'),
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('order_items').select('*'),
  ])

  const failed = [
    categories,
    extras,
    items,
    itemExtras,
    tables,
    team,
    orders,
    orderItems,
  ].find((result) => result.error)
  if (failed?.error) throw failed.error

  const extrasByItem = new Map<string, string[]>()
  for (const row of (itemExtras.data ?? []) as MenuItemExtraRow[]) {
    const current = extrasByItem.get(row.menu_item_id) ?? []
    current.push(row.extra_id)
    extrasByItem.set(row.menu_item_id, current)
  }

  const itemsByOrder = new Map<string, ReturnType<typeof mapOrderItem>[]>()
  for (const row of (orderItems.data ?? []) as OrderItemRow[]) {
    const current = itemsByOrder.get(row.order_id) ?? []
    current.push(mapOrderItem(row))
    itemsByOrder.set(row.order_id, current)
  }

  const mappedOrders = ((orders.data ?? []) as OrderRow[]).map((row) =>
    mapOrder(row, itemsByOrder.get(row.id) ?? []),
  )

  const profile = await loadCurrentProfile()

  return {
    categories: ((categories.data ?? []) as CategoryRow[]).map(mapCategory),
    extras: ((extras.data ?? []) as ExtraRow[]).map(mapExtra),
    items: ((items.data ?? []) as MenuItemRow[]).map((row) =>
      mapItem(row, extrasByItem.get(row.id) ?? []),
    ),
    tables: ((tables.data ?? []) as TableRow[]).map(mapTable),
    team: ((team.data ?? []) as TeamRow[]).map(mapMember),
    orders: mappedOrders,
    nextOrderNumber:
      mappedOrders.reduce((max, order) => Math.max(max, order.number), 0) + 1,
    activeMemberId: profile?.id ?? null,
  }
}
