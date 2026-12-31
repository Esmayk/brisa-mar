import { useMemo, useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { formatPrice } from '../../lib/money'
import { elapsedLabel } from '../../lib/orderMath'
import { canEditOrder } from '../../lib/permissions'
import type { MenuItem } from '../../types/models'
import { AddItemSheet } from './AddItemSheet'
import { OrderTotal } from './OrderTotal'

type OrderScreenProps = {
  orderId: string
  onBack: () => void
}

export function OrderScreen({ orderId, onBack }: OrderScreenProps) {
  const { profile } = useAuth()
  const { state, addOrderItem } = useAppStore()
  const canEdit = profile ? canEditOrder(profile.role) : false
  const order = state.orders.find((entry) => entry.id === orderId)
  const [tab, setTab] = useState('total')
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [draft, setDraft] = useState<MenuItem | null>(null)

  const categories = useMemo(
    () => [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [state.categories],
  )

  if (!order) {
    return (
      <div className="empty">
        Pedido não encontrado.
        <button type="button" className="ghost-btn" onClick={onBack}>
          Voltar
        </button>
      </div>
    )
  }

  const visibleItems = state.items.filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(query.trim().toLowerCase())
    if (query.trim()) return matchesQuery
    if (tab === 'total') return false
    return item.categoryId === tab
  })

  return (
    <div className="order-screen">
      <header className="app-header">
        <button type="button" className="icon-btn" style={{ marginLeft: 0 }} onClick={onBack}>
          ←
        </button>
        <h1>
          Pedido {elapsedLabel(order.createdAt)}
        </h1>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setSearching((value) => !value)}
        >
          ⌕
        </button>
      </header>

      {searching && (
        <div style={{ padding: '10px 14px 0' }}>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar item"
            style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid var(--line)' }}
          />
        </div>
      )}

      <div className="chip-row" style={{ padding: '12px 14px 0' }}>
        <button
          type="button"
          className={`chip ${tab === 'total' && !query ? 'active' : ''}`}
          onClick={() => {
            setTab('total')
            setQuery('')
          }}
        >
          Total
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`chip ${tab === category.id && !query ? 'active' : ''}`}
            onClick={() => {
              setTab(category.id)
              setQuery('')
            }}
          >
            {category.name}
          </button>
        ))}
      </div>

      <main className="app-main">
        {tab === 'total' && !query.trim() ? (
          <OrderTotal order={order} onClosed={onBack} />
        ) : (
          <div className="card">
            {visibleItems.length === 0 ? (
              <div className="empty">Nenhum item encontrado.</div>
            ) : (
              visibleItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="item-row row"
                  disabled={order.status !== 'open' || !canEdit}
                  onClick={() => {
                    if (canEdit) setDraft(item)
                  }}
                >
                  <span>{item.name}</span>
                  <span className="price">{formatPrice(item.price)}</span>
                </button>
              ))
            )}
          </div>
        )}
      </main>

      {draft && canEdit && (
        <AddItemSheet
          item={draft}
          extras={state.extras}
          onClose={() => setDraft(null)}
          onAdd={(item) => {
            addOrderItem(order.id, item)
            setDraft(null)
            setTab('total')
          }}
        />
      )}
    </div>
  )
}
