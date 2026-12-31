import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { formatMoney } from '../../lib/money'
import {
  formatClock,
  itemTotal,
  orderPlaceLabel,
  orderTotals,
} from '../../lib/orderMath'
import { PAYMENTS, paymentLabel } from '../../lib/payments'
import { canCloseOrder, canEditOrder } from '../../lib/permissions'
import type { Order, PaymentMethod } from '../../types/models'
import { ConfirmSheet } from '../ConfirmSheet'

type OrderTotalProps = {
  order: Order
  onClosed?: () => void
  onPreview: () => void
}

export function OrderTotal({ order, onClosed, onPreview }: OrderTotalProps) {
  const { profile } = useAuth()
  const { state, updateOrder, changeOrderItemQty, closeOrder } = useAppStore()
  const canEdit = profile ? canEditOrder(profile.role) : false
  const canClose = profile ? canCloseOrder(profile.role) : false
  const [payment, setPayment] = useState<PaymentMethod>('pix')
  const [confirming, setConfirming] = useState(false)
  const required = state.serviceFeeRequired
  const { subtotal, fee, total, hasFee } = orderTotals(order, required)
  const selectedPaymentLabel = paymentLabel(payment)
  const closedPayment = paymentLabel(order.paymentMethod)

  const confirmClose = () => {
    closeOrder(order.id, payment)
    setConfirming(false)
    onClosed?.()
  }

  return (
    <div className="stack">
      <div className="form-card stack">
        <label className="field">
          <span>Mesa</span>
          <input
            value={order.tableLabel}
            onChange={(event) => updateOrder(order.id, { tableLabel: event.target.value })}
            placeholder="mesa, pessoa, ..."
            readOnly={!canEdit || order.status !== 'open'}
          />
        </label>
        <label className="field">
          <span>Clientes</span>
          <input
            type="number"
            min={1}
            value={order.clients}
            onChange={(event) =>
              updateOrder(order.id, { clients: Number(event.target.value) || 1 })
            }
            readOnly={!canEdit || order.status !== 'open'}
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
              {order.status === 'open' && canEdit && (
                <div className="qty-box">
                  <button
                    type="button"
                    onClick={() => changeOrderItemQty(order.id, item.id, item.quantity - 1)}
                  >
                    −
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

      <div className="total-bar stack">
        <div className="row">
          <span>Subtotal</span>
          <span className="price">{formatMoney(subtotal)}</span>
        </div>
        {hasFee && (
          <div className="row">
            <span>10%</span>
            <span className="price">{formatMoney(fee)}</span>
          </div>
        )}
        <div className="row">
          <strong>Total</strong>
          <span className="price">{formatMoney(total)}</span>
        </div>
      </div>

      {order.status === 'open' && canEdit && !required && (
        <label className="check-row fee-check">
          <input
            type="checkbox"
            checked={order.includeServiceFee}
            onChange={(event) =>
              updateOrder(order.id, { includeServiceFee: event.target.checked })
            }
          />
          Incluir 10%
        </label>
      )}

      {order.status === 'open' && required && (
        <p className="muted">10% obrigatório nesta conta.</p>
      )}

      {order.status === 'open' && canClose && (
        <div className="field">
          <span>Pagamento</span>
          <div className="segmented">
            {PAYMENTS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={payment === entry.id ? 'active' : ''}
                onClick={() => setPayment(entry.id)}
              >
                {entry.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {order.status === 'closed' && (
        <div className="form-card stack">
          <div className="row">
            <span>Pagamento</span>
            <strong>{closedPayment ?? 'Fechado'}</strong>
          </div>
          {order.closedAt && (
            <div className="row">
              <span>Fechado às</span>
              <strong>{formatClock(order.closedAt)}</strong>
            </div>
          )}
        </div>
      )}

      {order.status === 'open' ? (
        <div className={`order-actions${canClose ? '' : ' single'}`}>
          <button type="button" className="ghost-btn" onClick={onPreview}>
            Prévia
          </button>
          {canClose && (
            <button
              type="button"
              className="primary-btn"
              disabled={order.items.length === 0}
              onClick={() => setConfirming(true)}
            >
              Fechar conta
            </button>
          )}
        </div>
      ) : (
        <div className="order-actions single">
          <button type="button" className="ghost-btn" onClick={onPreview}>
            Ver e imprimir
          </button>
        </div>
      )}

      {confirming && order.status === 'open' && (
        <ConfirmSheet
          title="Fechar conta"
          confirmLabel="Fechar conta"
          onConfirm={confirmClose}
          onClose={() => setConfirming(false)}
        >
          <p>
            Fechar a conta do Pedido {order.number} · {orderPlaceLabel(order)} no valor de{' '}
            <strong>{formatMoney(total)}</strong> com pagamento em {selectedPaymentLabel}?
          </p>
        </ConfirmSheet>
      )}
    </div>
  )
}
