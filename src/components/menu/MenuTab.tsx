import { useMemo, useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { createId } from '../../lib/ids'
import { importCatalogText } from '../../lib/importCatalog'
import { formatPrice } from '../../lib/money'
import { canManageCatalog } from '../../lib/permissions'
import type { MenuItem } from '../../types/models'
import { Sheet } from '../Sheet'
import { ExtrasPanel } from './ExtrasPanel'
import { ItemEditor } from './ItemEditor'

export function MenuTab() {
  const { profile } = useAuth()
  const { state, saveCategory, deleteCategory, saveItem, deleteItem, replaceCatalog } =
    useAppStore()
  const canEdit = profile ? canManageCatalog(profile.role) : false
  const [editor, setEditor] = useState<{ categoryId: string; item?: MenuItem } | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [importMessage, setImportMessage] = useState('')

  const categories = useMemo(
    () => [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [state.categories],
  )

  const addCategory = () => {
    const name = window.prompt('Nome da nova categoria')
    if (!name?.trim()) return
    saveCategory({
      id: createId('cat'),
      name: name.trim(),
      sortOrder: categories.length + 1,
    })
  }

  const runImport = () => {
    const result = importCatalogText(importText, state.categories, state.items)
    replaceCatalog(result.categories, result.items)
    setImportMessage(`${result.importedCount} item(ns) importado(s).`)
  }

  return (
    <>
      {categories.map((category) => {
        const items = state.items.filter((item) => item.categoryId === category.id)
        return (
          <section key={category.id}>
            <div className="row">
              <h2 className="section-title">{category.name}</h2>
              {canEdit && (
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => {
                    if (window.confirm(`Remover a categoria ${category.name}?`)) {
                      deleteCategory(category.id)
                    }
                  }}
                >
                  Remover
                </button>
              )}
            </div>
            <div className="card">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="item-row row"
                  onClick={() => {
                    if (canEdit) setEditor({ categoryId: category.id, item })
                  }}
                >
                  <span>{item.name}</span>
                  <span className="price">{formatPrice(item.price)}</span>
                </button>
              ))}
              {canEdit && (
                <button
                  type="button"
                  className="list-btn muted"
                  onClick={() => setEditor({ categoryId: category.id })}
                >
                  Adicionar novo prato
                </button>
              )}
            </div>
          </section>
        )
      })}

      {canEdit && (
        <>
          <button type="button" className="ghost-btn" style={{ width: '100%', marginTop: 16 }} onClick={addCategory}>
            Adicionar nova categoria
          </button>

          <button
            type="button"
            className="primary-btn"
            style={{ width: '100%', marginTop: 10 }}
            onClick={() => setImportOpen(true)}
          >
            Importar
          </button>
        </>
      )}

      <ExtrasPanel canEdit={canEdit} />

      {canEdit && (
        <p className="help-link">Como posso adicionar extras? Cadastre em Extras e vincule no prato.</p>
      )}

      {editor && canEdit && (
        <ItemEditor
          categoryId={editor.categoryId}
          item={editor.item}
          extras={state.extras}
          onClose={() => setEditor(null)}
          onSave={(item) => {
            saveItem(item)
            setEditor(null)
          }}
          onDelete={
            editor.item
              ? () => {
                  deleteItem(editor.item!.id)
                  setEditor(null)
                }
              : undefined
          }
        />
      )}

      {importOpen && canEdit && (
        <Sheet title="Importar cardápio" onClose={() => setImportOpen(false)}>
          <div className="stack">
            <p className="muted">Uma linha por item: categoria;nome;preço</p>
            <textarea
              rows={8}
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
              placeholder={'Petiscos;Batata Frita;20,00'}
            />
            <button type="button" className="primary-btn" onClick={runImport}>
              Importar
            </button>
            {importMessage && <p>{importMessage}</p>}
          </div>
        </Sheet>
      )}
    </>
  )
}
