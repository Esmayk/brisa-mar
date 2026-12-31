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
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const [importText, setImportText] = useState('')
  const [importMessage, setImportMessage] = useState('')

  const categories = useMemo(
    () => [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [state.categories],
  )

  const addCategory = () => {
    if (!categoryName.trim()) return
    saveCategory({
      id: createId('cat'),
      name: categoryName.trim(),
      sortOrder: categories.length + 1,
    })
    setCategoryName('')
    setCategoryOpen(false)
  }

  const runImport = () => {
    const result = importCatalogText(importText, state.categories, state.items)
    replaceCatalog(result.categories, result.items)
    setImportMessage(`${result.importedCount} item(ns) importado(s).`)
  }

  return (
    <>
      <h2 className="large-title">Menu</h2>
      {categories.map((category) => {
        const items = state.items.filter((item) => item.categoryId === category.id)
        return (
          <section key={category.id}>
            <div className="row category-head">
              <h3 className="section-title">{category.name}</h3>
              {canEdit && (
                <button
                  type="button"
                  className="danger-text"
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
                  className="list-btn"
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
        <div className="page-actions">
          <button type="button" className="ghost-btn" onClick={() => setCategoryOpen(true)}>
            Adicionar categoria
          </button>
          <button type="button" className="primary-btn" onClick={() => setImportOpen(true)}>
            Importar cardápio
          </button>
        </div>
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

      {categoryOpen && canEdit && (
        <Sheet title="Nova categoria" onClose={() => setCategoryOpen(false)}>
          <div className="stack">
            <label className="field">
              <span>Nome</span>
              <input
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="Petiscos"
              />
            </label>
            <button type="button" className="primary-btn" onClick={addCategory}>
              Salvar categoria
            </button>
          </div>
        </Sheet>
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
            {importMessage && <p className="muted">{importMessage}</p>}
          </div>
        </Sheet>
      )}
    </>
  )
}
