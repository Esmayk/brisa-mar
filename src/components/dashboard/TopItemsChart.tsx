import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMoney } from '../../lib/money'
import type { TopItem } from '../../lib/sales/metrics'
import { CHART_TOOLTIP } from './chartTheme'

type TopItemsChartProps = {
  data: TopItem[]
}

export function TopItemsChart({ data }: TopItemsChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    shortName: item.name.length > 12 ? `${item.name.slice(0, 12)}…` : item.name,
  }))
  const max = chartData.reduce((current, item) => Math.max(current, item.amount), 0)

  return (
    <section className="card chart-panel">
      <div className="chart-head">
        <div>
          <h3>Itens mais vendidos</h3>
          <p className="muted">Pelo valor lançado nas contas fechadas do período.</p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="empty">Nenhum item vendido neste período.</div>
      ) : (
        <div className="chart-box bars">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
            >
              <CartesianGrid stroke="rgba(138, 90, 50, 0.18)" strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: '#3f5563', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="shortName"
                tick={{ fill: '#3f5563', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={96}
              />
              <Tooltip
                contentStyle={CHART_TOOLTIP}
                labelFormatter={(_, payload) =>
                  (payload?.[0]?.payload as TopItem | undefined)?.name ?? ''
                }
                formatter={(value, _name, item) => {
                  const payload = item?.payload as TopItem | undefined
                  return [
                    `${formatMoney(Number(value ?? 0))} · ${payload?.quantity ?? 0} un.`,
                    'Vendido',
                  ]
                }}
              />
              <Bar dataKey="amount" radius={[4, 10, 10, 4]} maxBarSize={28}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={entry.amount === max ? '#12324d' : '#e0b15a'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
