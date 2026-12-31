import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { formatMoney } from '../../lib/money'
import { elapsedLabel, orderTitle, orderTotals } from '../../lib/orderMath'
import { paymentLabel } from '../../lib/payments'
import { canCreateOrder, canSeeClosedOrders } from '../../lib/permissions'
import { isToday } from '../../lib/sales/period'
import type { Order } from '../../types/models'

type OrdersTabProps = {
  onOpen: (order: Order) => void
  onCreate: () => void
  floatingCreate: boolean
}

export function OrdersTab({ onOpen, onCreate, floatingCreate }: OrdersTabProps) {
  const { profile } = useAuth()
  const { state } = useAppStore()
  const openOrders = state.orders.filter(
    (order) => order.status === 'open' && isToday(order.createdAt),
  )
  const closedToday = state.orders
    .filter(
      (order) => order.status === 'closed' && isToday(order.closedAt ?? order.createdAt),
    )
    .sort((left, right) =>
      (right.closedAt ?? right.createdAt).localeCompare(left.closedAt ?? left.createdAt),
    )
  const canCreate = profile ? canCreateOrder(profile.role) : false
  const canSeeClosed = profile ? canSeeClosedOrders(profile.role) : false

  return (
    <>
      <h2 className="large-title">Pedidos</h2>

      {canCreate && !floatingCreate && (
        <div className="page-actions orders-create">
          <button type="button" className="primary-btn" onClick={onCreate}>
            Novo pedido
          </button>
        </div>
      )}

      <h3 className="section-title">Abertos</h3>
      <div className="card">
        {openOrders.length === 0 ? (
          <div className="empty">
            {canCreate
              ? 'Nenhum pedido aberto. Toque em Novo pedido para começar.'
              : 'Nenhum pedido aberto no momento.'}
          </div>
        ) : (
          openOrders.map((order) => {
            const { total } = orderTotals(order, state.serviceFeeRequired)
            return (
              <button
                key={order.id}
                type="button"
                className="order-row"
                onClick={() => onOpen(order)}
              >
                <div className="row">
                  <strong>{orderTitle(order)}</strong>
                  <span className="price">{formatMoney(total)}</span>
                </div>
                <div className="muted">
                  {order.clients} cliente(s) · {elapsedLabel(order.createdAt)} ·{' '}
                  {order.items.length} item(ns)
                </div>
              </button>
            )
          })
        )}
      </div>

      {canSeeClosed && closedToday.length > 0 && (
        <>
          <h3 className="section-title">Fechados</h3>
          <div className="card">
            {closedToday.map((order) => {
              const { total, hasFee } = orderTotals(order, state.serviceFeeRequired)
              const payment = paymentLabel(order.paymentMethod)
              return (
                <button
                  key={order.id}
                  type="button"
                  className="order-row"
                  onClick={() => onOpen(order)}
                >
                  <div className="row">
                    <strong>{orderTitle(order)}</strong>
                    <span className="price">{formatMoney(total)}</span>
                  </div>
                  <div className="muted">{hasFee ? `${payment} · 10%` : payment}</div>
                </button>
              )
            })}
          </div>
        </>
      )}

      {canCreate && floatingCreate && (
        <button type="button" className="fab" onClick={onCreate} aria-label="Novo pedido">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      )}
    </>
  )
}
