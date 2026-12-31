import type {
  DiningTable,
  Order,
  OrderItem,
  PaymentMethod,
  TeamMember,
} from '../../types/models'
import { getSupabase } from '../supabase'

export async function persistTable(table: DiningTable): Promise<void> {
  const { error } = await getSupabase().from('dining_tables').upsert(table)
  if (error) throw error
}

export async function persistDeleteTable(tableId: string): Promise<void> {
  const { error } = await getSupabase().from('dining_tables').delete().eq('id', tableId)
  if (error) throw error
}

export async function persistMember(member: TeamMember): Promise<void> {
  const { error } = await getSupabase()
    .from('profiles')
    .update({ role: member.role, active: member.active, name: member.name })
    .eq('id', member.id)
  if (error) throw error
}

export async function persistDeleteMember(memberId: string): Promise<void> {
  const { error } = await getSupabase()
    .from('profiles')
    .update({ active: false })
    .eq('id', memberId)
  if (error) throw error
}

export async function persistNewOrder(order: Order): Promise<void> {
  const { error } = await getSupabase().from('orders').insert({
    id: order.id,
    number: order.number,
    table_id: order.tableId,
    table_label: order.tableLabel,
    guest_name: order.guestName,
    clients: order.clients,
    status: order.status,
    created_at: order.createdAt,
  })
  if (error) throw error
}

export async function persistOrderPatch(
  orderId: string,
  patch: Partial<Order>,
): Promise<void> {
  const payload: Record<string, unknown> = {}
  if (patch.tableId !== undefined) payload.table_id = patch.tableId
  if (patch.tableLabel !== undefined) payload.table_label = patch.tableLabel
  if (patch.guestName !== undefined) payload.guest_name = patch.guestName
  if (patch.clients !== undefined) payload.clients = patch.clients
  if (patch.status !== undefined) payload.status = patch.status
  if (patch.closedAt !== undefined) payload.closed_at = patch.closedAt
  if (patch.paymentMethod !== undefined) payload.payment_method = patch.paymentMethod

  const { error } = await getSupabase().from('orders').update(payload).eq('id', orderId)
  if (error) throw error
}

export async function persistOrderItem(orderId: string, item: OrderItem): Promise<void> {
  const { error } = await getSupabase().from('order_items').upsert({
    id: item.id,
    order_id: orderId,
    menu_item_id: item.menuItemId,
    name: item.name,
    unit_price: item.unitPrice,
    quantity: item.quantity,
    notes: item.notes,
    extras: item.extras,
  })
  if (error) throw error
}

export async function persistOrderItemQty(
  itemId: string,
  quantity: number,
): Promise<void> {
  const supabase = getSupabase()
  if (quantity <= 0) {
    const { error } = await supabase.from('order_items').delete().eq('id', itemId)
    if (error) throw error
    return
  }

  const { error } = await supabase
    .from('order_items')
    .update({ quantity })
    .eq('id', itemId)
  if (error) throw error
}

export async function persistCloseOrder(
  orderId: string,
  paymentMethod: PaymentMethod,
  closedAt: string,
): Promise<void> {
  await persistOrderPatch(orderId, {
    status: 'closed',
    paymentMethod,
    closedAt,
  })
}

export async function fetchNextOrderNumber(): Promise<number> {
  const { data, error } = await getSupabase().rpc('next_order_number')
  if (error) throw error
  return Number(data)
}
