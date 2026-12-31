import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import type { DiningTable, Order } from '../../types/models'
import { Sheet } from '../Sheet'

type NewOrderSheetProps = {
  table?: DiningTable | null
  onClose: () => void
  onCreated: (order: Order) => void
}

export function NewOrderSheet({ table, onClose, onCreated }: NewOrderSheetProps) {
  const { state, createOrder } = useAppStore()
  const [tableId, setTableId] = useState(table?.id ?? '')
  const [guestName, setGuestName] = useState('')
  const [clients, setClients] = useState(1)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const submit = async () => {
    const selected = state.tables.find((entry) => entry.id === tableId)
    setSaving(true)
    setFormError('')
    try {
      const order = await createOrder({
        tableId: selected?.id ?? null,
        tableLabel: selected ? `Mesa ${selected.number}` : 'Balcão',
        guestName: guestName.trim(),
        clients,
      })
      onCreated(order)
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : 'Não foi possível abrir o pedido.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet title="Novo pedido" onClose={onClose}>
      <div className="stack">
        <label className="field">
          <span>Mesa</span>
          <select value={tableId} onChange={(event) => setTableId(event.target.value)}>
            <option value="">Balcão</option>
            {state.tables.map((entry) => (
              <option key={entry.id} value={entry.id}>
                Mesa {entry.number}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Cliente ou referência</span>
          <input
            value={guestName}
            onChange={(event) => setGuestName(event.target.value)}
            placeholder="mesa, pessoa, ..."
          />
        </label>
        <label className="field">
          <span>Clientes</span>
          <input
            type="number"
            min={1}
            value={clients}
            onChange={(event) => setClients(Number(event.target.value) || 1)}
          />
        </label>
        {formError && <p className="muted">{formError}</p>}
        <button type="button" className="primary-btn" onClick={() => void submit()} disabled={saving}>
          {saving ? 'Abrindo...' : 'Abrir pedido'}
        </button>
      </div>
    </Sheet>
  )
}
