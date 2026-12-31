import type { Order, OrderItem } from '../types/models'

export function itemTotal(item: OrderItem): number {
  const extras = item.extras.reduce((sum, extra) => sum + extra.price, 0)
  return (item.unitPrice + extras) * item.quantity
}

export const SERVICE_FEE_RATE = 0.1

export function orderSubtotal(order: Order): number {
  return order.items.reduce((sum, item) => sum + itemTotal(item), 0)
}

export function orderHasServiceFee(order: Order, serviceFeeRequired: boolean): boolean {
  if (order.status === 'closed') {
    if (order.serviceFeeAmount !== undefined) return order.serviceFeeAmount > 0
    return order.includeServiceFee
  }
  return serviceFeeRequired || order.includeServiceFee
}

export function orderServiceFee(order: Order, serviceFeeRequired: boolean): number {
  if (order.status === 'closed' && order.serviceFeeAmount !== undefined) {
    return order.serviceFeeAmount
  }
  if (!orderHasServiceFee(order, serviceFeeRequired)) return 0
  return Math.round(orderSubtotal(order) * SERVICE_FEE_RATE * 100) / 100
}

export function orderTotals(order: Order, serviceFeeRequired: boolean) {
  const subtotal = orderSubtotal(order)
  const fee = orderServiceFee(order, serviceFeeRequired)
  return {
    subtotal,
    fee,
    total: subtotal + fee,
    hasFee: orderHasServiceFee(order, serviceFeeRequired),
  }
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function orderPlaceLabel(order: Order): string {
  const place = order.tableLabel.trim() || 'Balcão'
  const guest = order.guestName.trim()
  if (!guest) return place
  if (place.toLowerCase().includes(guest.toLowerCase())) return place
  return `${place} ${guest}`
}

export function orderTitle(order: Order): string {
  return `Pedido ${order.number} · ${orderPlaceLabel(order)}`
}

export function elapsedLabel(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return `${hours}:${String(rest).padStart(2, '0')}`
}
