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
import { useAuth } from './context/useAuth'
import { canCreateOrder, visibleTabs } from './lib/permissions'
import type { DiningTable, TabId } from './types/models'

const TAB_LABEL: Record<TabId, string> = {
  pedidos: 'Pedidos',
  mesas: 'Mesas',
  menu: 'Menu',
  equipe: 'Equipe',
}

export default function App() {
  const { profile, logout } = useAuth()
  const { state, loading, error, reload } = useAppStore()
  const tabs = useMemo(() => (profile ? visibleTabs(profile.role) : []), [profile])
  const [tab, setTab] = useState<TabId>('pedidos')
  const [helpOpen, setHelpOpen] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [tableDraft, setTableDraft] = useState<DiningTable | null>(null)

  const activeMember = useMemo(
    () => state.team.find((member) => member.id === state.activeMemberId) ?? profile,
    [profile, state.activeMemberId, state.team],
  )

  const currentTab = tabs.includes(tab) ? tab : (tabs[0] ?? 'pedidos')

  if (loading) {
    return (
      <div className="app-shell">
        <div className="empty">Carregando dados do Brisa Mar...</div>
      </div>
    )
  }

  if (error && state.categories.length === 0) {
    return (
      <div className="app-shell">
        <div className="empty">
          <p>{error}</p>
          <button type="button" className="primary-btn" onClick={() => void reload()}>
            Tentar de novo
          </button>
        </div>
      </div>
    )
  }

  if (orderId) {
    return <OrderScreen orderId={orderId} onBack={() => setOrderId(null)} />
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="avatar">{(activeMember?.name ?? 'B').slice(0, 1).toUpperCase()}</div>
        <div>
          <h1 className="brand-script">Brisa Mar</h1>
          <div className="header-user">{activeMember?.name}</div>
        </div>
        <button
          type="button"
          className="ghost-btn header-logout"
          onClick={() => void logout()}
        >
          Sair
        </button>
        <button type="button" className="icon-btn" onClick={() => setHelpOpen(true)} aria-label="Ajuda">
          ?
        </button>
      </header>

      {tabs.length > 1 && (
        <nav
          className="tab-bar"
          style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}
        >
          {tabs.map((entry) => (
            <button
              key={entry}
              type="button"
              className={currentTab === entry ? 'active' : ''}
              onClick={() => setTab(entry)}
            >
              {TAB_LABEL[entry]}
            </button>
          ))}
        </nav>
      )}

      <InstallBanner />
      {error && <div className="install-banner">{error}</div>}

      <main className="app-main">
        {currentTab === 'pedidos' && (
          <OrdersTab
            onOpen={(order) => setOrderId(order.id)}
            onCreate={() => {
              setTableDraft(null)
              setCreating(true)
            }}
          />
        )}
        {currentTab === 'mesas' && (
          <TablesTab
            onOpenOrder={(order) => setOrderId(order.id)}
            onOpenTable={(table) => {
              setTableDraft(table)
              setCreating(true)
            }}
          />
        )}
        {currentTab === 'menu' && <MenuTab />}
        {currentTab === 'equipe' && <TeamTab />}
      </main>

      {creating && profile && canCreateOrder(profile.role) && (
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
