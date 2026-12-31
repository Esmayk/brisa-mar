import { formatMoney } from '../../lib/money'
import { formatClock } from '../../lib/orderMath'
import type { RecentSale } from '../../lib/sales/metrics'
import type { Order } from '../../types/models'

type RecentSalesListProps = {
  sales: RecentSale[]
  onOpen: (order: Order) => void
}

function saleWhen(iso: string): string {
  const date = new Date(iso)
  const today = new Date()
  const sameDay = date.toDateString() === today.toDateString()
  if (sameDay) return formatClock(iso)
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export function RecentSalesList({ sales, onOpen }: RecentSalesListProps) {
  return (
    <section>
      <h3 className="section-title">Últimas contas</h3>
      <div className="card">
        {sales.length === 0 ? (
          <div className="empty">Nenhuma conta fechada neste período.</div>
        ) : (
          sales.map((sale) => (
            <button
              key={sale.order.id}
              type="button"
              className="order-row"
              onClick={() => onOpen(sale.order)}
            >
              <div className="row">
                <strong>{sale.title}</strong>
                <span className="price">{formatMoney(sale.amount)}</span>
              </div>
              <div className="muted">
                {sale.payment} · {saleWhen(sale.closedAt)}
              </div>
            </button>
          ))
        )}
      </div>
    </section>
  )
}
