import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { emptyState, loadRemoteState } from '../lib/db/loadState'
import {
  persistCatalog,
  persistCategory,
  persistDeleteCategory,
  persistDeleteExtra,
  persistDeleteItem,
  persistExtra,
  persistItem,
} from '../lib/db/persistCatalog'
import {
  fetchNextOrderNumber,
  persistCloseOrder,
  persistDeleteMember,
  persistDeleteTable,
  persistMember,
  persistNewOrder,
  persistOrderItem,
  persistOrderItemQty,
  persistOrderPatch,
  persistTable,
} from '../lib/db/persistOps'
import { createId } from '../lib/ids'
import { saveActiveMemberId } from '../lib/session'
import type { AppState, Order } from '../types/models'
import { AppStoreContext, type StoreValue } from './storeContext'
import {
  addOrderItem,
  changeOrderItemQty,
  closeOrder,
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

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Não foi possível sincronizar com o banco.'
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(emptyState)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      const remote = await loadRemoteState()
      setState(remote)
      setError(null)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const persist = useCallback(
    async (task: () => Promise<void>) => {
      try {
        await task()
        setError(null)
      } catch (caught) {
        setError(errorMessage(caught))
        await reload()
      }
    },
    [reload],
  )

  const value = useMemo<StoreValue>(
    () => ({
      state,
      loading,
      error,
      reload,
      createOrder: async (input) => {
        const number = await fetchNextOrderNumber()
        const order: Order = {
          id: createId('order'),
          number,
          tableId: input.tableId,
          tableLabel: input.tableLabel,
          guestName: input.guestName,
          clients: Math.max(1, input.clients),
          items: [],
          status: 'open',
          createdAt: new Date().toISOString(),
        }
        await persistNewOrder(order)
        setState((current) => ({
          ...current,
          orders: [order, ...current.orders],
          nextOrderNumber: number + 1,
        }))
        return order
      },
      updateOrder: (orderId, patch) => {
        setState((current) => updateOrder(current, orderId, patch))
        void persist(() => persistOrderPatch(orderId, patch))
      },
      addOrderItem: (orderId, item) => {
        setState((current) => addOrderItem(current, orderId, item))
        void persist(() => persistOrderItem(orderId, item))
      },
      changeOrderItemQty: (orderId, itemId, quantity) => {
        setState((current) => changeOrderItemQty(current, orderId, itemId, quantity))
        void persist(() => persistOrderItemQty(itemId, quantity))
      },
      closeOrder: (orderId, paymentMethod) => {
        const closedAt = new Date().toISOString()
        setState((current) => closeOrder(current, orderId, paymentMethod))
        void persist(() => persistCloseOrder(orderId, paymentMethod, closedAt))
      },
      saveCategory: (category) => {
        setState((current) => upsertCategory(current, category))
        void persist(() => persistCategory(category))
      },
      deleteCategory: (categoryId) => {
        setState((current) => removeCategory(current, categoryId))
        void persist(() => persistDeleteCategory(categoryId))
      },
      saveItem: (item) => {
        setState((current) => upsertItem(current, item))
        void persist(() => persistItem(item))
      },
      deleteItem: (itemId) => {
        setState((current) => removeItem(current, itemId))
        void persist(() => persistDeleteItem(itemId))
      },
      saveExtra: (extra) => {
        const next = upsertExtra(state, extra)
        const linkedIds = next.items
          .filter((item) => item.extraIds.includes(extra.id))
          .map((item) => item.id)
        setState(next)
        void persist(() => persistExtra(extra, linkedIds))
      },
      deleteExtra: (extraId) => {
        setState((current) => removeExtra(current, extraId))
        void persist(() => persistDeleteExtra(extraId))
      },
      saveTable: (table) => {
        setState((current) => upsertTable(current, table))
        void persist(() => persistTable(table))
      },
      deleteTable: (tableId) => {
        setState((current) => removeTable(current, tableId))
        void persist(() => persistDeleteTable(tableId))
      },
      saveMember: (member) => {
        const next = upsertMember(state, member)
        saveActiveMemberId(next.activeMemberId)
        setState(next)
        void persist(() => persistMember(member))
      },
      deleteMember: (memberId) => {
        const next = removeMember(state, memberId)
        saveActiveMemberId(next.activeMemberId)
        setState(next)
        void persist(() => persistDeleteMember(memberId))
      },
      setActiveMember: (memberId) => {
        saveActiveMemberId(memberId)
        setState((current) => ({ ...current, activeMemberId: memberId }))
      },
      replaceCatalog: (categories, items) => {
        setState((current) => ({ ...current, categories, items }))
        void persist(() => persistCatalog(categories, items))
      },
    }),
    [error, loading, persist, reload, state],
  )

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}
