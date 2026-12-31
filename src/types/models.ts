export type TabId = 'vendas' | 'pedidos' | 'mesas' | 'menu' | 'equipe'

export type TeamRole = 'gerente' | 'caixa' | 'garcom' | 'cozinha'

export type PaymentMethod = 'dinheiro' | 'pix' | 'cartao'

export type OrderStatus = 'open' | 'closed'

export type Category = {
  id: string
  name: string
  sortOrder: number
}

export type Extra = {
  id: string
  name: string
  price: number
}

export type MenuItem = {
  id: string
  categoryId: string
  name: string
  price: number
  extraIds: string[]
}

export type DiningTable = {
  id: string
  number: number
  seats: number
}

export type TeamMember = {
  id: string
  name: string
  username: string
  role: TeamRole
  active: boolean
}

export type OrderExtra = {
  extraId: string
  name: string
  price: number
}

export type OrderItem = {
  id: string
  menuItemId: string
  name: string
  unitPrice: number
  quantity: number
  extras: OrderExtra[]
  notes: string
}

export type Order = {
  id: string
  number: number
  tableId: string | null
  tableLabel: string
  guestName: string
  clients: number
  items: OrderItem[]
  status: OrderStatus
  createdAt: string
  closedAt?: string
  paymentMethod?: PaymentMethod
  includeServiceFee: boolean
  serviceFeeAmount?: number
}

export type AppState = {
  categories: Category[]
  items: MenuItem[]
  extras: Extra[]
  tables: DiningTable[]
  team: TeamMember[]
  orders: Order[]
  nextOrderNumber: number
  activeMemberId: string | null
  serviceFeeRequired: boolean
}
