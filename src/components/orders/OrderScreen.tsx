import { useEffect, useMemo, useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { formatPrice } from '../../lib/money'
import { elapsedLabel, orderPlaceLabel } from '../../lib/orderMath'
import { canEditOrder } from '../../lib/permissions'
import type { MenuItem } from '../../types/models'
import { AddItemSheet } from './AddItemSheet'
import { CustomerPreview } from './CustomerPreview'
import { OrderTotal } from './OrderTotal'

type OrderScreenProps = {
  orderId: string
  onBack: () => void
}

export function OrderScreen({ orderId, onBack }: OrderScreenProps) {
  const { profile } = useAuth()
  const { state, addOrderItem, consolidateOrder } = useAppStore()
  const canEdit = profile ? canEditOrder(profile.role) : false
  const order = state.orders.find((entry) => entry.id === orderId)
  const [tab, setTab] = useState('total')
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [draft, setDraft] = useState<MenuItem | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  const categories = useMemo(
    () => [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [state.categories],
  )
  const isOpen = order?.status === 'open'

  useEffect(() => {
    if (orderId && isOpen) consolidateOrder(orderId)
  }, [consolidateOrder, isOpen, orderId])

  if (!order) {
    return (
      <div className="app-shell">
        <div className="empty empty-error">
          <p>Pedido não encontrado.</p>
          <button type="button" className="ghost-btn" onClick={onBack}>
            Voltar
          </button>
        </div>
      </div>
    )
  }

  if (previewOpen) {
    return <CustomerPreview order={order} onClose={() => setPreviewOpen(false)} />
  }

  const visibleItems = state.items.filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(query.trim().toLowerCase())
    if (query.trim()) return matchesQuery
    if (tab === 'total') return false
    return item.categoryId === tab
  })

  return (
    <div className="app-shell order-screen">
      <header className="app-header">
        <div className="nav-side">
          <button type="button" className="nav-text-btn nav-back" onClick={onBack}>
            Pedidos
          </button>
        </div>
        <h1 className="nav-title">Pedido {order.number}</h1>
        <div className="nav-side end">
          {isOpen && (
            <button
              type="button"
              className="nav-text-btn"
              onClick={() => setSearching((value) => !value)}
            >
              Buscar
            </button>
          )}
        </div>
      </header>

      {isOpen && searching && (
        <div className="search-wrap">
          <input
            className="search-field"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar item"
          />
        </div>
      )}

      {isOpen && (
        <div className="chip-row">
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
      )}

      <main className="app-main">
        <p className="muted">
          {orderPlaceLabel(order)} · {elapsedLabel(order.createdAt)}
        </p>
        {!isOpen || (tab === 'total' && !query.trim()) ? (
          <OrderTotal
            order={order}
            onClosed={() => setPreviewOpen(false)}
            onPreview={() => setPreviewOpen(true)}
          />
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

      {draft && canEdit && isOpen && (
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
