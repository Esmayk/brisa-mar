import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { createId } from '../../lib/ids'
import { formatMoney } from '../../lib/money'
import { orderTotal } from '../../lib/orderMath'
import type { DiningTable, Order } from '../../types/models'

type TablesTabProps = {
  onOpenOrder: (order: Order) => void
  onOpenTable: (table: DiningTable) => void
}

export function TablesTab({ onOpenOrder, onOpenTable }: TablesTabProps) {
  const { state, saveTable, deleteTable } = useAppStore()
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
      <div className="row" style={{ marginBottom: 12 }}>
        <h2 className="section-title" style={{ margin: 0 }}>
          Mesas
        </h2>
        <button type="button" className="ghost-btn" onClick={() => setManaging((value) => !value)}>
          {managing ? 'Concluir' : 'Gerenciar'}
        </button>
      </div>

      <div className="table-grid">
        {state.tables.map((table) => {
          const order = openByTable.get(table.id)
          return (
            <button
              key={table.id}
              type="button"
              className={`table-card ${order ? 'busy' : ''}`}
              onClick={() => (order ? onOpenOrder(order) : onOpenTable(table))}
            >
              <strong>Mesa {table.number}</strong>
              <div>{order ? 'Ocupada' : 'Livre'}</div>
              <div>{order ? formatMoney(orderTotal(order)) : `${table.seats} lugares`}</div>
              {managing && (
                <span
                  className="muted"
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

      {managing && (
        <button type="button" className="primary-btn" style={{ marginTop: 14 }} onClick={addTable}>
          Adicionar mesa
        </button>
      )}
    </>
  )
}
