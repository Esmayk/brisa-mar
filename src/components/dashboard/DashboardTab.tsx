import { useMemo, useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { formatMoney } from '../../lib/money'
import { buildSalesDashboard, buildSalesEvolution } from '../../lib/sales/metrics'
import { SALES_PERIODS, type SalesPeriod } from '../../lib/sales/period'
import type { Order } from '../../types/models'
import { MetricCard } from './MetricCard'
import { PaymentMixChart } from './PaymentMixChart'
import { RecentSalesList } from './RecentSalesList'
import { SalesEvolutionChart } from './SalesEvolutionChart'
import { TopItemsChart } from './TopItemsChart'

type DashboardTabProps = {
  onOpen: (order: Order) => void
}

function ticketHint(count: number): string {
  return count === 1 ? '1 conta fechada' : `${count} contas fechadas`
}

export function DashboardTab({ onOpen }: DashboardTabProps) {
  const { state } = useAppStore()
  const [period, setPeriod] = useState<SalesPeriod>('today')
  const dashboard = useMemo(
    () => buildSalesDashboard(state.orders, state.serviceFeeRequired, period),
    [period, state.orders, state.serviceFeeRequired],
  )
  const evolution = useMemo(
    () => ({
      day: buildSalesEvolution(state.orders, state.serviceFeeRequired, 'day'),
      month: buildSalesEvolution(state.orders, state.serviceFeeRequired, 'month'),
    }),
    [state.orders, state.serviceFeeRequired],
  )

  return (
    <div className="dashboard">
      <h2 className="large-title">Vendas</h2>
      <p className="muted dashboard-lead">
        Faturamento, tendência e origem das contas fechadas.
      </p>

      <div className="segmented four" role="tablist" aria-label="Período das vendas">
        {SALES_PERIODS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={period === option.id ? 'active' : ''}
            onClick={() => setPeriod(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="metric-grid">
        <MetricCard
          label="Faturamento"
          value={formatMoney(dashboard.revenue)}
          hint={ticketHint(dashboard.ticketCount)}
        />
        <MetricCard
          label="Ticket médio"
          value={formatMoney(dashboard.averageTicket)}
          hint="Por conta fechada"
        />
        <MetricCard
          label="Taxa 10%"
          value={formatMoney(dashboard.feeTotal)}
          hint="Somada nas contas do período"
        />
        <MetricCard
          label="Em aberto"
          value={formatMoney(dashboard.openValue)}
          hint={
            dashboard.openCount === 1
              ? '1 pedido ainda aberto'
              : `${dashboard.openCount} pedidos ainda abertos`
          }
        />
      </div>

      <SalesEvolutionChart series={evolution} />

      <div className="dashboard-split">
        <PaymentMixChart data={dashboard.payments} />
        <TopItemsChart data={dashboard.topItems} />
      </div>

      <RecentSalesList sales={dashboard.recent} onOpen={onOpen} />
    </div>
  )
}
