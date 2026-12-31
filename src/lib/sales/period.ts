export type SalesPeriod = 'today' | 'week' | 'month' | 'all'
export type EvolutionPeriod = 'day' | 'month'

export const SALES_PERIODS: { id: SalesPeriod; label: string }[] = [
  { id: 'today', label: 'Hoje' },
  { id: 'week', label: '7 dias' },
  { id: 'month', label: 'Mês' },
  { id: 'all', label: 'Tudo' },
]

export const EVOLUTION_PERIODS: { id: EvolutionPeriod; label: string; hint: string }[] = [
  { id: 'day', label: 'Diário', hint: 'Últimos 14 dias' },
  { id: 'month', label: 'Mensal', hint: 'Últimos 12 meses' },
]

const TIME_ZONE = 'America/Sao_Paulo'
const MONTH_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export type DateParts = { year: number; month: number; day: number }

export function zonedParts(value: string | Date): DateParts {
  const date = typeof value === 'string' ? new Date(value) : value
  const bits = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  ) as { year: string; month: string; day: string }

  return {
    year: Number(bits.year),
    month: Number(bits.month),
    day: Number(bits.day),
  }
}

export function dayKey(parts: DateParts): string {
  return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`
}

export function monthKey(parts: DateParts): string {
  return `${parts.year}-${String(parts.month).padStart(2, '0')}`
}

export function addDays(parts: DateParts, days: number): DateParts {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days))
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  }
}

export function addMonths(parts: DateParts, months: number): DateParts {
  const date = new Date(Date.UTC(parts.year, parts.month - 1 + months, 1))
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: 1,
  }
}

export function dayLabel(parts: DateParts): string {
  return `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}`
}

export function monthLabel(parts: DateParts): string {
  return `${MONTH_SHORT[parts.month - 1]}/${String(parts.year).slice(2)}`
}

export function periodStart(period: SalesPeriod, now = new Date()): DateParts | null {
  const today = zonedParts(now)
  if (period === 'all') return null
  if (period === 'today') return today
  if (period === 'week') return addDays(today, -6)
  return { year: today.year, month: today.month, day: 1 }
}

export function isOnOrAfter(parts: DateParts, start: DateParts | null): boolean {
  if (!start) return true
  return dayKey(parts) >= dayKey(start)
}

export function isToday(iso: string, now = new Date()): boolean {
  return dayKey(zonedParts(iso)) === dayKey(zonedParts(now))
}
