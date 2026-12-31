import type {
  Category,
  DiningTable,
  Extra,
  MenuItem,
  Order,
  OrderExtra,
  OrderItem,
  PaymentMethod,
  TeamMember,
  TeamRole,
} from '../../types/models'

export type CategoryRow = { id: string; name: string; sort_order: number }
export type ExtraRow = { id: string; name: string; price: number | string }
export type MenuItemRow = {
  id: string
  category_id: string
  name: string
  price: number | string
}
export type MenuItemExtraRow = { menu_item_id: string; extra_id: string }
export type TableRow = { id: string; number: number; seats: number }
export type TeamRow = {
  id: string
  name: string
  username: string
  role: string
  active: boolean
}
export type OrderRow = {
  id: string
  number: number
  table_id: string | null
  table_label: string
  guest_name: string
  clients: number
  status: string
  created_at: string
  closed_at: string | null
  payment_method: string | null
  include_service_fee: boolean | null
  service_fee_amount: number | string | null
}

export type SettingsRow = {
  id: string
  service_fee_required: boolean
}
export type OrderItemRow = {
  id: string
  order_id: string
  menu_item_id: string
  name: string
  unit_price: number | string
  quantity: number
  notes: string
  extras: OrderExtra[] | null
}

export function toNumber(value: number | string): number {
  return typeof value === 'number' ? value : Number(value)
}

export function mapCategory(row: CategoryRow): Category {
  return { id: row.id, name: row.name, sortOrder: row.sort_order }
}

export function mapExtra(row: ExtraRow): Extra {
  return { id: row.id, name: row.name, price: toNumber(row.price) }
}

export function mapItem(row: MenuItemRow, extraIds: string[]): MenuItem {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    price: toNumber(row.price),
    extraIds,
  }
}

export function mapTable(row: TableRow): DiningTable {
  return { id: row.id, number: row.number, seats: row.seats }
}

export function mapMember(row: TeamRow): TeamMember {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    role: row.role as TeamRole,
    active: row.active,
  }
}

export function mapOrderItem(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    menuItemId: row.menu_item_id,
    name: row.name,
    unitPrice: toNumber(row.unit_price),
    quantity: row.quantity,
    extras: row.extras ?? [],
    notes: row.notes ?? '',
  }
}

export function mapOrder(row: OrderRow, items: OrderItem[]): Order {
  return {
    id: row.id,
    number: row.number,
    tableId: row.table_id,
    tableLabel: row.table_label,
    guestName: row.guest_name,
    clients: row.clients,
    items,
    status: row.status === 'closed' ? 'closed' : 'open',
    createdAt: row.created_at,
    closedAt: row.closed_at ?? undefined,
    paymentMethod: (row.payment_method as PaymentMethod | null) ?? undefined,
    includeServiceFee: row.include_service_fee ?? true,
    serviceFeeAmount:
      row.service_fee_amount === null || row.service_fee_amount === undefined
        ? undefined
        : toNumber(row.service_fee_amount),
  }
}
