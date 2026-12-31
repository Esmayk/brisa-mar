import type { OrderItem } from '../types/models'

function extraKey(item: OrderItem): string {
  return item.extras
    .map((extra) => `${extra.extraId}:${extra.price}`)
    .sort()
    .join('|')
}

export function sameOrderLine(left: OrderItem, right: OrderItem): boolean {
  return (
    left.menuItemId === right.menuItemId &&
    left.notes.trim() === right.notes.trim() &&
    extraKey(left) === extraKey(right)
  )
}

export function mergeIncomingItem(items: OrderItem[], incoming: OrderItem): OrderItem[] {
  const consolidated = consolidateOrderItems(items)
  const match = consolidated.find((item) => sameOrderLine(item, incoming))
  if (!match) return [...consolidated, incoming]
  return consolidated.map((item) =>
    item.id === match.id ? { ...item, quantity: item.quantity + incoming.quantity } : item,
  )
}

export function consolidateOrderItems(items: OrderItem[]): OrderItem[] {
  const result: OrderItem[] = []
  for (const item of items) {
    const index = result.findIndex((entry) => sameOrderLine(entry, item))
    if (index < 0) {
      result.push(item)
      continue
    }
    result[index] = {
      ...result[index],
      quantity: result[index].quantity + item.quantity,
    }
  }
  return result
}

export function orderItemsChanged(before: OrderItem[], after: OrderItem[]): boolean {
  if (before.length !== after.length) return true
  return before.some((item, index) => {
    const next = after[index]
    return item.id !== next.id || item.quantity !== next.quantity
  })
}
