import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { formatMoney } from '../../lib/money'
import { elapsedLabel, orderTotal } from '../../lib/orderMath'
import { canCreateOrder, canSeeClosedOrders } from '../../lib/permissions'
import type { Order } from '../../types/models'

type OrdersTabProps = {
  onOpen: (order: Order) => void
  onCreate: () => void
}

export function OrdersTab({ onOpen, onCreate }: OrdersTabProps) {
  const { profile } = useAuth()
  const { state } = useAppStore()
  const openOrders = state.orders.filter((order) => order.status === 'open')
  const closedToday = state.orders.filter((order) => order.status === 'closed').slice(0, 8)
  const canCreate = profile ? canCreateOrder(profile.role) : false
  const canSeeClosed = profile ? canSeeClosedOrders(profile.role) : false

  return (
    <>
      <img className="hero-photo" src="/kiosk.jpg" alt="Brisa Mar" />

      <h2 className="section-title">Pedidos abertos</h2>
      <div className="card">
        {openOrders.length === 0 ? (
          <div className="empty">
            {canCreate
              ? 'Nenhum pedido aberto. Toque em + para começar.'
              : 'Nenhum pedido aberto no momento.'}
          </div>
        ) : (
          openOrders.map((order) => (
            <button
              key={order.id}
              type="button"
              className="order-row"
              onClick={() => onOpen(order)}
            >
              <div className="row">
                <strong>
                  Pedido {order.number} · {order.tableLabel || 'Balcão'}
                </strong>
                <span className="price">{formatMoney(orderTotal(order))}</span>
              </div>
              <div className="muted">
                {order.clients} cliente(s) · {elapsedLabel(order.createdAt)} ·{' '}
                {order.items.length} item(ns)
              </div>
            </button>
          ))
        )}
      </div>

      {canSeeClosed && closedToday.length > 0 && (
        <>
          <h2 className="section-title">Fechados</h2>
          <div className="card">
            {closedToday.map((order) => (
              <div key={order.id} className="order-row">
                <div className="row">
                  <strong>
                    Pedido {order.number} · {order.tableLabel || 'Balcão'}
                  </strong>
                  <span className="price">{formatMoney(orderTotal(order))}</span>
                </div>
                <div className="muted">{order.paymentMethod ?? 'fechado'}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {canCreate && (
        <button type="button" className="fab" onClick={onCreate} aria-label="Novo pedido">
          +
        </button>
      )}
    </>
  )
}
