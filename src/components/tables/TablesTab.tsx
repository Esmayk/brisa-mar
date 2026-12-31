import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { createId } from '../../lib/ids'
import { formatMoney } from '../../lib/money'
import { orderTotals } from '../../lib/orderMath'
import { canCreateOrder, canManageTables } from '../../lib/permissions'
import type { DiningTable, Order } from '../../types/models'

type TablesTabProps = {
  onOpenOrder: (order: Order) => void
  onOpenTable: (table: DiningTable) => void
}

export function TablesTab({ onOpenOrder, onOpenTable }: TablesTabProps) {
  const { profile } = useAuth()
  const { state, saveTable, deleteTable } = useAppStore()
  const canManage = profile ? canManageTables(profile.role) : false
  const canOpen = profile ? canCreateOrder(profile.role) : false
  const [managing, setManaging] = useState(false)

  const openByTable = new Map(
    state.orders
      .filter((order) => order.status === 'open' && order.tableId)
      .map((order) => [order.tableId as string, order]),
  )

  const addTable = () => {
    const nextNumber =
      state.tables.reduce((max, table) => Math.max(max, table.number), 0) + 1
    saveTable({ id: createId('table'), number: nextNumber, seats: 4 })
  }

  return (
    <>
      <div className="toolbar">
        <h2 className="large-title">Mesas</h2>
        {canManage && (
          <button type="button" className="nav-text-btn" onClick={() => setManaging((value) => !value)}>
            {managing ? 'Concluir' : 'Editar'}
          </button>
        )}
      </div>

      <div className="table-grid">
        {state.tables.map((table) => {
          const order = openByTable.get(table.id)
          return (
            <button
              key={table.id}
              type="button"
              className={`table-card ${order ? 'busy' : ''}`}
              onClick={() => {
                if (order) onOpenOrder(order)
                else if (canOpen) onOpenTable(table)
              }}
            >
              <strong>Mesa {table.number}</strong>
              <span className="table-status">{order ? 'Ocupada' : 'Livre'}</span>
              <div className="muted">
                {order
                  ? formatMoney(orderTotals(order, state.serviceFeeRequired).total)
                  : `${table.seats} lugares`}
              </div>
              {managing && (
                <span
                  className={`table-remove ${order ? 'muted' : 'danger-text'}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    if (!order) deleteTable(table.id)
                  }}
                >
                  {order ? 'Em uso' : 'Remover'}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {canManage && managing && (
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={addTable}>
            Adicionar mesa
          </button>
        </div>
      )}
    </>
  )
}
