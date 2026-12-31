import { useAppStore } from '../../context/useAppStore'
import { formatMoney } from '../../lib/money'
import {
  formatClock,
  itemTotal,
  orderPlaceLabel,
  orderTotals,
} from '../../lib/orderMath'
import { paymentLabel } from '../../lib/payments'
import type { Order } from '../../types/models'
import { ThermalReceipt } from './ThermalReceipt'

type CustomerPreviewProps = {
  order: Order
  onClose: () => void
}

export function CustomerPreview({ order, onClose }: CustomerPreviewProps) {
  const { state } = useAppStore()
  const required = state.serviceFeeRequired
  const { subtotal, fee, total, hasFee } = orderTotals(order, required)
  const closed = order.status === 'closed'

  return (
    <div className="app-shell customer-preview">
      <header className="app-header">
        <div className="nav-side">
          <button type="button" className="nav-text-btn nav-back" onClick={onClose}>
            Voltar
          </button>
        </div>
        <h1 className="nav-title">{order.status === 'closed' ? 'Conta' : 'Prévia'}</h1>
        <div className="nav-side end" />
      </header>

      <main className="app-main">
        <div className="preview-hero">
          <p className="preview-kicker">Brisa Mar</p>
          <h2>{order.status === 'closed' ? 'Conta fechada' : 'Prévia da conta'}</h2>
          <p className="muted">
            Pedido {order.number} · {orderPlaceLabel(order)}
          </p>
          <p className="muted">{order.clients} cliente(s)</p>
          {closed && (
            <p className="muted">
              {paymentLabel(order.paymentMethod)}
              {order.closedAt ? ` · ${formatClock(order.closedAt)}` : ''}
            </p>
          )}
        </div>

        <div className="card">
          {order.items.length === 0 ? (
            <div className="empty">Nenhum item lançado ainda.</div>
          ) : (
            order.items.map((item) => (
              <div key={item.id} className="item-row">
                <div className="row">
                  <strong>
                    {item.quantity}x {item.name}
                  </strong>
                  <span className="price">{formatMoney(itemTotal(item))}</span>
                </div>
                {item.extras.length > 0 && (
                  <div className="muted">
                    {item.extras.map((extra) => extra.name).join(', ')}
                  </div>
                )}
                {item.notes && <div className="muted">{item.notes}</div>}
              </div>
            ))
          )}
        </div>

        <div className="total-bar preview-total stack">
          {hasFee && (
            <>
              <div className="row">
                <span>Subtotal</span>
                <span className="price">{formatMoney(subtotal)}</span>
              </div>
              <div className="row">
                <span>10%</span>
                <span className="price">{formatMoney(fee)}</span>
              </div>
            </>
          )}
          <div className="row">
            <strong>Total</strong>
            <span className="price">{formatMoney(total)}</span>
          </div>
        </div>

        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={() => window.print()}>
            Imprimir
          </button>
        </div>
      </main>

      <ThermalReceipt order={order} />
    </div>
  )
}
