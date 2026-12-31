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
  type SettingsRow,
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
    serviceFeeRequired: false,
  }
}

export async function loadRemoteState(): Promise<AppState> {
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
    settings,
  ] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('extras').select('*').order('name'),
    supabase.from('menu_items').select('*').order('name'),
    supabase.from('menu_item_extras').select('*'),
    supabase.from('dining_tables').select('*').order('number'),
    supabase.from('profiles').select('id, username, name, role, active').order('name'),
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('order_items').select('*'),
    supabase.from('app_settings').select('id, service_fee_required').eq('id', 'default').maybeSingle(),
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
    settings,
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
    serviceFeeRequired: Boolean((settings.data as SettingsRow | null)?.service_fee_required),
  }
}
