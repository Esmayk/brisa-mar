import { createId } from '../lib/ids'
import type {
  AppState,
  Category,
  DiningTable,
  Extra,
  MenuItem,
  Order,
  OrderItem,
  PaymentMethod,
  TeamMember,
} from '../types/models'

export function createOrder(
  state: AppState,
  input: { tableId: string | null; tableLabel: string; guestName: string; clients: number },
): { state: AppState; order: Order } {
  const order: Order = {
    id: createId('order'),
    number: state.nextOrderNumber,
    tableId: input.tableId,
    tableLabel: input.tableLabel,
    guestName: input.guestName,
    clients: Math.max(1, input.clients),
    items: [],
    status: 'open',
    createdAt: new Date().toISOString(),
  }

  return {
    order,
    state: {
      ...state,
      orders: [order, ...state.orders],
      nextOrderNumber: state.nextOrderNumber + 1,
    },
  }
}

export function updateOrder(
  state: AppState,
  orderId: string,
  patch: Partial<Order>,
): AppState {
  return {
    ...state,
    orders: state.orders.map((order) =>
      order.id === orderId ? { ...order, ...patch } : order,
    ),
  }
}

export function addOrderItem(state: AppState, orderId: string, item: OrderItem): AppState {
  return {
    ...state,
    orders: state.orders.map((order) =>
      order.id === orderId ? { ...order, items: [...order.items, item] } : order,
    ),
  }
}

export function changeOrderItemQty(
  state: AppState,
  orderId: string,
  itemId: string,
  quantity: number,
): AppState {
  return {
    ...state,
    orders: state.orders.map((order) => {
      if (order.id !== orderId) return order
      const items =
        quantity <= 0
          ? order.items.filter((item) => item.id !== itemId)
          : order.items.map((item) => (item.id === itemId ? { ...item, quantity } : item))
      return { ...order, items }
    }),
  }
}

export function closeOrder(
  state: AppState,
  orderId: string,
  paymentMethod: PaymentMethod,
): AppState {
  return updateOrder(state, orderId, {
    status: 'closed',
    closedAt: new Date().toISOString(),
    paymentMethod,
  })
}

export function upsertCategory(state: AppState, category: Category): AppState {
  const exists = state.categories.some((entry) => entry.id === category.id)
  return {
    ...state,
    categories: exists
      ? state.categories.map((entry) => (entry.id === category.id ? category : entry))
      : [...state.categories, category],
  }
}

export function removeCategory(state: AppState, categoryId: string): AppState {
  return {
    ...state,
    categories: state.categories.filter((category) => category.id !== categoryId),
    items: state.items.filter((item) => item.categoryId !== categoryId),
  }
}

export function upsertItem(state: AppState, item: MenuItem): AppState {
  const exists = state.items.some((entry) => entry.id === item.id)
  return {
    ...state,
    items: exists
      ? state.items.map((entry) => (entry.id === item.id ? item : entry))
      : [...state.items, item],
  }
}

export function removeItem(state: AppState, itemId: string): AppState {
  return {
    ...state,
    items: state.items.filter((item) => item.id !== itemId),
  }
}

export function upsertExtra(state: AppState, extra: Extra): AppState {
  const exists = state.extras.some((entry) => entry.id === extra.id)
  return {
    ...state,
    extras: exists
      ? state.extras.map((entry) => (entry.id === extra.id ? extra : entry))
      : [...state.extras, extra],
    items: exists
      ? state.items
      : state.items.map((item) =>
          item.extraIds.length > 0
            ? { ...item, extraIds: [...item.extraIds, extra.id] }
            : item,
        ),
  }
}

export function removeExtra(state: AppState, extraId: string): AppState {
  return {
    ...state,
    extras: state.extras.filter((extra) => extra.id !== extraId),
    items: state.items.map((item) => ({
      ...item,
      extraIds: item.extraIds.filter((id) => id !== extraId),
    })),
  }
}

export function upsertTable(state: AppState, table: DiningTable): AppState {
  const exists = state.tables.some((entry) => entry.id === table.id)
  return {
    ...state,
    tables: exists
      ? state.tables.map((entry) => (entry.id === table.id ? table : entry))
      : [...state.tables, table].sort((a, b) => a.number - b.number),
  }
}

export function removeTable(state: AppState, tableId: string): AppState {
  return {
    ...state,
    tables: state.tables.filter((table) => table.id !== tableId),
  }
}

export function upsertMember(state: AppState, member: TeamMember): AppState {
  const exists = state.team.some((entry) => entry.id === member.id)
  const team = exists
    ? state.team.map((entry) => (entry.id === member.id ? member : entry))
    : [...state.team, member]

  return {
    ...state,
    team,
    activeMemberId: state.activeMemberId ?? member.id,
  }
}

export function removeMember(state: AppState, memberId: string): AppState {
  return {
    ...state,
    team: state.team.filter((member) => member.id !== memberId),
    activeMemberId: state.activeMemberId === memberId ? null : state.activeMemberId,
  }
}
