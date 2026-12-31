import type { ReactNode } from 'react'
import { Sheet } from './Sheet'

type ConfirmSheetProps = {
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmSheet({
  title,
  children,
  confirmLabel,
  cancelLabel = 'Cancelar',
  onConfirm,
  onClose,
}: ConfirmSheetProps) {
  return (
    <Sheet title={title} onClose={onClose}>
      <div className="stack">
        {children}
        <button type="button" className="primary-btn" onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type="button" className="ghost-btn" onClick={onClose}>
          {cancelLabel}
        </button>
      </div>
    </Sheet>
  )
}
