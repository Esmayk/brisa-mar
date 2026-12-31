import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { createId } from '../../lib/ids'
import { formatPrice, parsePrice } from '../../lib/money'

export function ExtrasPanel({ canEdit }: { canEdit: boolean }) {
  const { state, saveExtra, deleteExtra } = useAppStore()
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')

  const add = () => {
    const parsed = parsePrice(price)
    if (!name.trim() || parsed === null) return
    saveExtra({ id: createId('extra'), name: name.trim(), price: parsed })
    setName('')
    setPrice('')
  }

  return (
    <>
      <h3 className="section-title">Extras</h3>
      <div className="card">
        {state.extras.length === 0 ? (
          <div className="empty">Nenhum extra cadastrado.</div>
        ) : (
          state.extras.map((extra) => (
            <div key={extra.id} className="item-row row">
              <span>
                {extra.name} · {formatPrice(extra.price)}
              </span>
              {canEdit && (
                <button type="button" className="danger-text" onClick={() => deleteExtra(extra.id)}>
                  Remover
                </button>
              )}
            </div>
          ))
        )}
      </div>
      {canEdit && (
        <div className="form-card stack page-actions">
          <label className="field">
            <span>Novo extra</span>
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="field">
            <span>Preço</span>
            <input value={price} onChange={(event) => setPrice(event.target.value)} />
          </label>
          <button type="button" className="primary-btn" onClick={add}>
            Adicionar extra
          </button>
        </div>
      )}
    </>
  )
}
