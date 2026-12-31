import { useMemo, useState } from 'react'
import { createId } from '../../lib/ids'
import { formatMoney } from '../../lib/money'
import type { Extra, MenuItem, OrderItem } from '../../types/models'
import { Sheet } from '../Sheet'

type AddItemSheetProps = {
  item: MenuItem
  extras: Extra[]
  onClose: () => void
  onAdd: (item: OrderItem) => void
}

export function AddItemSheet({ item, extras, onClose, onAdd }: AddItemSheetProps) {
  const available = extras.filter((extra) => item.extraIds.includes(extra.id))
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')
  const [selected, setSelected] = useState<string[]>([])

  const chosen = useMemo(
    () => available.filter((extra) => selected.includes(extra.id)),
    [available, selected],
  )

  const unit = item.price + chosen.reduce((sum, extra) => sum + extra.price, 0)

  const toggle = (extraId: string) => {
    setSelected((current) =>
      current.includes(extraId)
        ? current.filter((id) => id !== extraId)
        : [...current, extraId],
    )
  }

  const submit = () => {
    onAdd({
      id: createId('line'),
      menuItemId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity,
      extras: chosen.map((extra) => ({
        extraId: extra.id,
        name: extra.name,
        price: extra.price,
      })),
      notes: notes.trim(),
    })
  }

  return (
    <Sheet title={item.name} onClose={onClose}>
      <div className="stack">
        <div className="row">
          <span>Quantidade</span>
          <div className="qty-box">
            <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
              −
            </button>
            <strong>{quantity}</strong>
            <button type="button" onClick={() => setQuantity((value) => value + 1)}>
              +
            </button>
          </div>
        </div>

        {available.length > 0 && (
          <div>
            <strong>Extras</strong>
            {available.map((extra) => (
              <label key={extra.id} className="check-row">
                <input
                  type="checkbox"
                  checked={selected.includes(extra.id)}
                  onChange={() => toggle(extra.id)}
                />
                <span>
                  {extra.name} · {formatMoney(extra.price)}
                </span>
              </label>
            ))}
          </div>
        )}

        <label className="field">
          <span>Observação</span>
          <input
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="sem gelo, bem passado..."
          />
        </label>

        <button type="button" className="primary-btn" onClick={submit}>
          Adicionar {formatMoney(unit * quantity)}
        </button>
      </div>
    </Sheet>
  )
}
