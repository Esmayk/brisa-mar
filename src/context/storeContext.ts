import { createContext } from 'react'
import type {
  AppState,
  Category,
  DiningTable,
  Extra,
  MenuItem,
  Order,
  OrderItem,
  PaymentMethod,
  TeamMember,
} from '../types/models'

export type StoreValue = {
  state: AppState
  loading: boolean
  error: string | null
  reload: () => Promise<void>
  createOrder: (input: {
    tableId: string | null
    tableLabel: string
    guestName: string
    clients: number
  }) => Promise<Order>
  updateOrder: (orderId: string, patch: Partial<Order>) => void
  addOrderItem: (orderId: string, item: OrderItem) => void
  consolidateOrder: (orderId: string) => void
  changeOrderItemQty: (orderId: string, itemId: string, quantity: number) => void
  closeOrder: (orderId: string, paymentMethod: PaymentMethod) => void
  saveServiceFeeRequired: (required: boolean) => void
  saveCategory: (category: Category) => void
  deleteCategory: (categoryId: string) => void
  saveItem: (item: MenuItem) => void
  deleteItem: (itemId: string) => void
  saveExtra: (extra: Extra) => void
  deleteExtra: (extraId: string) => void
  saveTable: (table: DiningTable) => void
  deleteTable: (tableId: string) => void
  saveMember: (member: TeamMember) => void
  deleteMember: (memberId: string) => void
  setActiveMember: (memberId: string | null) => void
  replaceCatalog: (categories: Category[], items: MenuItem[]) => void
}

export const AppStoreContext = createContext<StoreValue | null>(null)
