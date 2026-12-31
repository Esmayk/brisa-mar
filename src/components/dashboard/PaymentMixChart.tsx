import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatMoney } from '../../lib/money'
import type { PaymentSlice } from '../../lib/sales/metrics'
import { CHART_TOOLTIP, PAYMENT_COLORS } from './chartTheme'

type PaymentMixChartProps = {
  data: PaymentSlice[]
}

export function PaymentMixChart({ data }: PaymentMixChartProps) {
  const totalCount = data.reduce((sum, item) => sum + item.count, 0)
  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0)
  const chartData = data.map((item, index) => ({
    ...item,
    value: item.count,
    color: PAYMENT_COLORS[index % PAYMENT_COLORS.length],
  }))

  return (
    <section className="card chart-panel">
      <div className="chart-head">
        <div>
          <h3>Forma de pagamento</h3>
          <p className="muted">
            {totalCount === 0
              ? 'Nenhuma conta fechada no período.'
              : `${totalCount} conta(s) · ${formatMoney(totalAmount)}`}
          </p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="empty">As formas de pagamento aparecem quando uma conta é fechada.</div>
      ) : (
        <div className="payment-mix">
          <div className="chart-box pie">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="label"
                  innerRadius="68%"
                  outerRadius="88%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={CHART_TOOLTIP}
                  formatter={(value, _name, item) => {
                    const payload = item?.payload as PaymentSlice | undefined
                    return [
                      `${value} · ${formatMoney(payload?.amount ?? 0)}`,
                      payload?.label ?? 'Vendas',
                    ]
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-center">
              <p className="metric-label">Contas</p>
              <strong>{totalCount}</strong>
            </div>
          </div>
          <ul className="mix-list">
            {chartData.map((item) => {
              const share = totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0
              return (
                <li key={item.label}>
                  <span className="mix-dot" style={{ background: item.color }} />
                  <div>
                    <strong>{item.label}</strong>
                    <p className="muted">
                      {formatMoney(item.amount)} · {share}%
                    </p>
                  </div>
                  <span className="price">{item.count}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
