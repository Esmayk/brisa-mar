import { itemTotal, orderTitle, orderTotals } from '../orderMath'
import { PAYMENTS, paymentLabel } from '../payments'
import type { Order, PaymentMethod } from '../../types/models'
import {
  addDays,
  addMonths,
  dayKey,
  dayLabel,
  isOnOrAfter,
  monthKey,
  monthLabel,
  periodStart,
  zonedParts,
  type EvolutionPeriod,
  type SalesPeriod,
} from './period'

export type PaymentSlice = {
  method: PaymentMethod | 'outro'
  label: string
  count: number
  amount: number
}

export type TopItem = {
  name: string
  quantity: number
  amount: number
}

export type EvolutionPoint = {
  key: string
  label: string
  amount: number
  count: number
}

export type RecentSale = {
  order: Order
  title: string
  amount: number
  payment: string
  closedAt: string
}

export type SalesDashboard = {
  revenue: number
  ticketCount: number
  averageTicket: number
  feeTotal: number
  openCount: number
  openValue: number
  payments: PaymentSlice[]
  topItems: TopItem[]
  recent: RecentSale[]
}

function closedAt(order: Order): string {
  return order.closedAt ?? order.createdAt
}

function closedInPeriod(
  orders: Order[],
  period: SalesPeriod,
  now = new Date(),
): Order[] {
  const start = periodStart(period, now)
  return orders.filter((order) => {
    if (order.status !== 'closed') return false
    return isOnOrAfter(zonedParts(closedAt(order)), start)
  })
}

export function buildSalesDashboard(
  orders: Order[],
  serviceFeeRequired: boolean,
  period: SalesPeriod,
  now = new Date(),
): SalesDashboard {
  const closed = closedInPeriod(orders, period, now)
  const open = orders.filter((order) => order.status === 'open')
  const revenue = closed.reduce(
    (sum, order) => sum + orderTotals(order, serviceFeeRequired).total,
    0,
  )
  const feeTotal = closed.reduce(
    (sum, order) => sum + orderTotals(order, serviceFeeRequired).fee,
    0,
  )

  return {
    revenue,
    ticketCount: closed.length,
    averageTicket: closed.length === 0 ? 0 : Math.round((revenue / closed.length) * 100) / 100,
    feeTotal,
    openCount: open.length,
    openValue: open.reduce(
      (sum, order) => sum + orderTotals(order, serviceFeeRequired).total,
      0,
    ),
    payments: paymentSlices(closed, serviceFeeRequired),
    topItems: topItems(closed),
    recent: recentSales(closed, serviceFeeRequired),
  }
}

export function buildSalesEvolution(
  orders: Order[],
  serviceFeeRequired: boolean,
  period: EvolutionPeriod,
  now = new Date(),
): EvolutionPoint[] {
  const closed = orders.filter((order) => order.status === 'closed')
  const today = zonedParts(now)

  if (period === 'month') {
    const buckets = new Map<string, EvolutionPoint>()
    for (let offset = 11; offset >= 0; offset -= 1) {
      const parts = addMonths(today, -offset)
      const key = monthKey(parts)
      buckets.set(key, { key, label: monthLabel(parts), amount: 0, count: 0 })
    }
    for (const order of closed) {
      const key = monthKey(zonedParts(closedAt(order)))
      const bucket = buckets.get(key)
      if (!bucket) continue
      bucket.amount += orderTotals(order, serviceFeeRequired).total
      bucket.count += 1
    }
    return [...buckets.values()]
  }

  const buckets = new Map<string, EvolutionPoint>()
  for (let offset = 13; offset >= 0; offset -= 1) {
    const parts = addDays(today, -offset)
    const key = dayKey(parts)
    buckets.set(key, { key, label: dayLabel(parts), amount: 0, count: 0 })
  }
  for (const order of closed) {
    const key = dayKey(zonedParts(closedAt(order)))
    const bucket = buckets.get(key)
    if (!bucket) continue
    bucket.amount += orderTotals(order, serviceFeeRequired).total
    bucket.count += 1
  }
  return [...buckets.values()]
}

function paymentSlices(orders: Order[], serviceFeeRequired: boolean): PaymentSlice[] {
  const slices = new Map<string, PaymentSlice>()
  for (const payment of PAYMENTS) {
    slices.set(payment.id, {
      method: payment.id,
      label: payment.label,
      count: 0,
      amount: 0,
    })
  }

  for (const order of orders) {
    const method = order.paymentMethod ?? 'outro'
    const current = slices.get(method) ?? {
      method: 'outro' as const,
      label: paymentLabel(order.paymentMethod),
      count: 0,
      amount: 0,
    }
    current.count += 1
    current.amount += orderTotals(order, serviceFeeRequired).total
    slices.set(method, current)
  }

  return [...slices.values()].filter((slice) => slice.count > 0)
}

function topItems(orders: Order[]): TopItem[] {
  const items = new Map<string, TopItem>()
  for (const order of orders) {
    for (const item of order.items) {
      const current = items.get(item.name) ?? { name: item.name, quantity: 0, amount: 0 }
      current.quantity += item.quantity
      current.amount += itemTotal(item)
      items.set(item.name, current)
    }
  }
  return [...items.values()]
    .sort((left, right) => right.amount - left.amount || right.quantity - left.quantity)
    .slice(0, 6)
}

function recentSales(orders: Order[], serviceFeeRequired: boolean): RecentSale[] {
  return [...orders]
    .sort((left, right) => closedAt(right).localeCompare(closedAt(left)))
    .slice(0, 6)
    .map((order) => ({
      order,
      title: orderTitle(order),
      amount: orderTotals(order, serviceFeeRequired).total,
      payment: paymentLabel(order.paymentMethod),
      closedAt: closedAt(order),
    }))
}
