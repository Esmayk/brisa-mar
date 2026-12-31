import { useAppStore } from '../../context/useAppStore'
import { formatMoney, formatPrice } from '../../lib/money'
import {
  formatClock,
  itemTotal,
  orderPlaceLabel,
  orderTotals,
} from '../../lib/orderMath'
import { paymentLabel } from '../../lib/payments'
import type { Order } from '../../types/models'

type ThermalReceiptProps = {
  order: Order
}

export function ThermalReceipt({ order }: ThermalReceiptProps) {
  const { state } = useAppStore()
  const required = state.serviceFeeRequired
  const { subtotal, fee, total, hasFee } = orderTotals(order, required)

  return (
    <div className="thermal-receipt" aria-hidden="true">
      <p className="thermal-center thermal-brand">BRISA MAR</p>
      <p className="thermal-center">
        {order.status === 'closed' ? 'CONTA FECHADA' : 'PRÉVIA DA CONTA'}
      </p>
      <p className="thermal-rule" />
      <p>Pedido {order.number}</p>
      <p>{orderPlaceLabel(order)}</p>
      <p>
        {order.clients} cliente(s) · {formatClock(order.createdAt)}
      </p>
      {order.status === 'closed' && (
        <p>
          {paymentLabel(order.paymentMethod).toUpperCase()}
          {order.closedAt ? ` · ${formatClock(order.closedAt)}` : ''}
        </p>
      )}
      <p className="thermal-rule" />
      {order.items.length === 0 ? (
        <p>Nenhum item lançado.</p>
      ) : (
        order.items.map((item) => (
          <div key={item.id} className="thermal-item">
            <div className="thermal-row">
              <span>
                {item.quantity}x {item.name}
              </span>
              <span>{formatPrice(itemTotal(item))}</span>
            </div>
            {item.extras.length > 0 && (
              <p className="thermal-extra">
                + {item.extras.map((extra) => extra.name).join(', ')}
              </p>
            )}
            {item.notes && <p className="thermal-extra">{item.notes}</p>}
          </div>
        ))
      )}
      <p className="thermal-rule" />
      {hasFee && (
        <>
          <div className="thermal-row">
            <span>SUBTOTAL</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="thermal-row">
            <span>10%</span>
            <span>{formatPrice(fee)}</span>
          </div>
        </>
      )}
      <div className="thermal-row thermal-total">
        <strong>TOTAL</strong>
        <strong>{formatMoney(total)}</strong>
      </div>
      <p className="thermal-rule" />
      <p className="thermal-center">Obrigado!</p>
    </div>
  )
}
