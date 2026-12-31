import type { PaymentMethod } from '../types/models'

export const PAYMENTS: { id: PaymentMethod; label: string }[] = [
  { id: 'pix', label: 'Pix' },
  { id: 'dinheiro', label: 'Dinheiro' },
  { id: 'cartao', label: 'Cartão' },
]

export function paymentLabel(method?: PaymentMethod | null): string {
  return PAYMENTS.find((entry) => entry.id === method)?.label ?? method ?? 'Fechado'
}
