import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadState, saveState } from '../lib/storage'
import type { AppState } from '../types/models'
import { AppStoreContext, type StoreValue } from './storeContext'
import {
  addOrderItem,
  changeOrderItemQty,
  closeOrder,
  createOrder,
  removeCategory,
  removeExtra,
  removeItem,
  removeMember,
  removeTable,
  updateOrder,
  upsertCategory,
  upsertExtra,
  upsertItem,
  upsertMember,
  upsertTable,
} from './storeActions'

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const value = useMemo<StoreValue>(
    () => ({
      state,
      createOrder: (input) => {
        const result = createOrder(state, input)
        setState(result.state)
        return result.order
      },
      updateOrder: (orderId, patch) =>
        setState((current) => updateOrder(current, orderId, patch)),
      addOrderItem: (orderId, item) =>
        setState((current) => addOrderItem(current, orderId, item)),
      changeOrderItemQty: (orderId, itemId, quantity) =>
        setState((current) => changeOrderItemQty(current, orderId, itemId, quantity)),
      closeOrder: (orderId, paymentMethod) =>
        setState((current) => closeOrder(current, orderId, paymentMethod)),
      saveCategory: (category) => setState((current) => upsertCategory(current, category)),
      deleteCategory: (categoryId) =>
        setState((current) => removeCategory(current, categoryId)),
      saveItem: (item) => setState((current) => upsertItem(current, item)),
      deleteItem: (itemId) => setState((current) => removeItem(current, itemId)),
      saveExtra: (extra) => setState((current) => upsertExtra(current, extra)),
      deleteExtra: (extraId) => setState((current) => removeExtra(current, extraId)),
      saveTable: (table) => setState((current) => upsertTable(current, table)),
      deleteTable: (tableId) => setState((current) => removeTable(current, tableId)),
      saveMember: (member) => setState((current) => upsertMember(current, member)),
      deleteMember: (memberId) => setState((current) => removeMember(current, memberId)),
      setActiveMember: (memberId) =>
        setState((current) => ({ ...current, activeMemberId: memberId })),
      replaceCatalog: (categories, items) =>
        setState((current) => ({ ...current, categories, items })),
    }),
    [state],
  )

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}
