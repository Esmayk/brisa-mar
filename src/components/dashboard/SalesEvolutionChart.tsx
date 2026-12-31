import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMoney } from '../../lib/money'
import {
  EVOLUTION_PERIODS,
  type EvolutionPeriod,
} from '../../lib/sales/period'
import type { EvolutionPoint } from '../../lib/sales/metrics'
import { CHART_TOOLTIP } from './chartTheme'

type SalesEvolutionChartProps = {
  series: Record<EvolutionPeriod, EvolutionPoint[]>
}

export function SalesEvolutionChart({ series }: SalesEvolutionChartProps) {
  const [period, setPeriod] = useState<EvolutionPeriod>('day')
  const active = EVOLUTION_PERIODS.find((option) => option.id === period)!
  const data = series[period]
  const totals = useMemo(
    () =>
      data.reduce(
        (acc, point) => {
          acc.amount += point.amount
          acc.count += point.count
          return acc
        },
        { amount: 0, count: 0 },
      ),
    [data],
  )
  const empty = data.every((point) => point.count === 0)

  return (
    <section className="card chart-panel">
      <div className="chart-head">
        <div>
          <h3>Evolução de vendas</h3>
          <p className="muted">
            {active.hint}
            {totals.count > 0
              ? ` · ${totals.count} conta(s) · ${formatMoney(totals.amount)}`
              : ''}
          </p>
        </div>
        <div className="segmented two">
          {EVOLUTION_PERIODS.map((option) => (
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
      </div>

      {empty ? (
        <div className="empty">Ainda não há contas fechadas neste intervalo.</div>
      ) : (
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="salesEvolutionFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#12324d" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#12324d" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(138, 90, 50, 0.18)" strokeDasharray="4 6" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#3f5563', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={18}
              />
              <YAxis
                tick={{ fill: '#3f5563', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(value: number) =>
                  value >= 1000 ? `${Math.round(value / 100) / 10}k` : String(value)
                }
              />
              <Tooltip
                contentStyle={CHART_TOOLTIP}
                formatter={(value) => [formatMoney(Number(value ?? 0)), 'Faturamento']}
                labelFormatter={(label, payload) => {
                  const point = payload?.[0]?.payload as EvolutionPoint | undefined
                  return point ? `${label} · ${point.count} conta(s)` : String(label)
                }}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#12324d"
                strokeWidth={2.2}
                fill="url(#salesEvolutionFill)"
                dot={{ r: 3, fill: '#12324d', stroke: '#fff8ec', strokeWidth: 2 }}
                activeDot={{ r: 5, fill: '#e0b15a', stroke: '#12324d', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
