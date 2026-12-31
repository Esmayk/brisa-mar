import { useState } from 'react'
import { createId } from '../../lib/ids'
import { formatPrice, parsePrice } from '../../lib/money'
import type { Extra, MenuItem } from '../../types/models'
import { Sheet } from '../Sheet'

type ItemEditorProps = {
  categoryId: string
  item?: MenuItem
  extras: Extra[]
  onClose: () => void
  onSave: (item: MenuItem) => void
  onDelete?: () => void
}

export function ItemEditor({
  categoryId,
  item,
  extras,
  onClose,
  onSave,
  onDelete,
}: ItemEditorProps) {
  const [name, setName] = useState(item?.name ?? '')
  const [price, setPrice] = useState(item ? formatPrice(item.price) : '')
  const [extraIds, setExtraIds] = useState<string[]>(item?.extraIds ?? [])

  const toggle = (extraId: string) => {
    setExtraIds((current) =>
      current.includes(extraId)
        ? current.filter((id) => id !== extraId)
        : [...current, extraId],
    )
  }

  const submit = () => {
    const parsed = parsePrice(price)
    if (!name.trim() || parsed === null) return
    onSave({
      id: item?.id ?? createId('item'),
      categoryId,
      name: name.trim(),
      price: parsed,
      extraIds,
    })
  }

  return (
    <Sheet title={item ? 'Editar item' : 'Novo item'} onClose={onClose}>
      <div className="stack">
        <label className="field">
          <span>Nome</span>
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="field">
          <span>Preço</span>
          <input
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="0,00"
          />
        </label>
        {extras.length > 0 && (
          <div>
            <strong>Extras deste item</strong>
            {extras.map((extra) => (
              <label key={extra.id} className="check-row">
                <input
                  type="checkbox"
                  checked={extraIds.includes(extra.id)}
                  onChange={() => toggle(extra.id)}
                />
                {extra.name}
              </label>
            ))}
          </div>
        )}
        <button type="button" className="primary-btn" onClick={submit}>
          Salvar
        </button>
        {onDelete && (
          <button type="button" className="danger-btn" onClick={onDelete}>
            Excluir item
          </button>
        )}
      </div>
    </Sheet>
  )
}
