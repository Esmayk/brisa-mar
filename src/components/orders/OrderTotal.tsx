import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { formatMoney } from '../../lib/money'
import { itemTotal, orderTotal } from '../../lib/orderMath'
import type { Order, PaymentMethod } from '../../types/models'

type OrderTotalProps = {
  order: Order
  onClosed: () => void
}

export function OrderTotal({ order, onClosed }: OrderTotalProps) {
  const { updateOrder, changeOrderItemQty, closeOrder } = useAppStore()
  const [payment, setPayment] = useState<PaymentMethod>('pix')
  const total = orderTotal(order)

  return (
    <div className="stack">
      <div className="card" style={{ padding: 16 }}>
        <label className="field">
          <span>Mesa</span>
          <input
            value={order.tableLabel}
            onChange={(event) => updateOrder(order.id, { tableLabel: event.target.value })}
            placeholder="mesa, pessoa, ..."
          />
        </label>
        <label className="field" style={{ marginTop: 10 }}>
          <span>Clientes</span>
          <input
            type="number"
            min={1}
            value={order.clients}
            onChange={(event) =>
              updateOrder(order.id, { clients: Number(event.target.value) || 1 })
            }
          />
        </label>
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
              {order.status === 'open' && (
                <div className="qty-box" style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    onClick={() => changeOrderItemQty(order.id, item.id, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => changeOrderItemQty(order.id, item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="card row" style={{ padding: 16 }}>
        <strong>Total</strong>
        <span className="price">{formatMoney(total)}</span>
      </div>

      {order.status === 'open' && (
        <div className="stack">
          <label className="field">
            <span>Pagamento</span>
            <select
              value={payment}
              onChange={(event) => setPayment(event.target.value as PaymentMethod)}
            >
              <option value="pix">Pix</option>
              <option value="dinheiro">Dinheiro</option>
              <option value="cartao">Cartão</option>
            </select>
          </label>
          <button
            type="button"
            className="primary-btn"
            disabled={order.items.length === 0}
            onClick={() => {
              closeOrder(order.id, payment)
              onClosed()
            }}
          >
            Fechar conta
          </button>
        </div>
      )}
    </div>
  )
}
