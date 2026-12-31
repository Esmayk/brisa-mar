import type { Order, OrderItem } from '../types/models'

export function itemTotal(item: OrderItem): number {
  const extras = item.extras.reduce((sum, extra) => sum + extra.price, 0)
  return (item.unitPrice + extras) * item.quantity
}

export function orderTotal(order: Order): number {
  return order.items.reduce((sum, item) => sum + itemTotal(item), 0)
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function elapsedLabel(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return `${hours}:${String(rest).padStart(2, '0')}`
}
