import { useMemo, useState } from 'react'
import { HelpScreen } from './components/HelpScreen'
import { InstallBanner } from './components/InstallBanner'
import { MenuTab } from './components/menu/MenuTab'
import { NewOrderSheet } from './components/orders/NewOrderSheet'
import { OrderScreen } from './components/orders/OrderScreen'
import { OrdersTab } from './components/orders/OrdersTab'
import { TablesTab } from './components/tables/TablesTab'
import { TeamTab } from './components/team/TeamTab'
import { useAppStore } from './context/useAppStore'
import type { DiningTable, TabId } from './types/models'

const TABS: { id: TabId; label: string }[] = [
  { id: 'pedidos', label: 'Pedidos' },
  { id: 'mesas', label: 'Mesas' },
  { id: 'menu', label: 'Menu' },
  { id: 'equipe', label: 'Equipe' },
]

export default function App() {
  const { state } = useAppStore()
  const [tab, setTab] = useState<TabId>('pedidos')
  const [helpOpen, setHelpOpen] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [tableDraft, setTableDraft] = useState<DiningTable | null>(null)

  const activeMember = useMemo(
    () => state.team.find((member) => member.id === state.activeMemberId),
    [state.team, state.activeMemberId],
  )

  if (orderId) {
    return <OrderScreen orderId={orderId} onBack={() => setOrderId(null)} />
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="avatar">{(activeMember?.name ?? 'B').slice(0, 1).toUpperCase()}</div>
        <h1 className="brand-script">Brisa Mar</h1>
        <button type="button" className="icon-btn" onClick={() => setHelpOpen(true)} aria-label="Ajuda">
          ?
        </button>
      </header>

      <nav className="tab-bar">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={tab === entry.id ? 'active' : ''}
            onClick={() => setTab(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </nav>

      <InstallBanner />

      <main className="app-main">
        {tab === 'pedidos' && (
          <OrdersTab
            onOpen={(order) => setOrderId(order.id)}
            onCreate={() => {
              setTableDraft(null)
              setCreating(true)
            }}
          />
        )}
        {tab === 'mesas' && (
          <TablesTab
            onOpenOrder={(order) => setOrderId(order.id)}
            onOpenTable={(table) => {
              setTableDraft(table)
              setCreating(true)
            }}
          />
        )}
        {tab === 'menu' && <MenuTab />}
        {tab === 'equipe' && <TeamTab />}
      </main>

      {creating && (
        <NewOrderSheet
          table={tableDraft}
          onClose={() => setCreating(false)}
          onCreated={(order) => {
            setCreating(false)
            setOrderId(order.id)
          }}
        />
      )}

      {helpOpen && <HelpScreen onClose={() => setHelpOpen(false)} />}
    </div>
  )
}
