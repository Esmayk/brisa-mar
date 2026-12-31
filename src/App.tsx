import { useEffect, useMemo, useRef, useState } from 'react'
import { DashboardTab } from './components/dashboard/DashboardTab'
import { HelpScreen } from './components/HelpScreen'
import { InstallBanner } from './components/InstallBanner'
import { MenuTab } from './components/menu/MenuTab'
import { NewOrderSheet } from './components/orders/NewOrderSheet'
import { OrderScreen } from './components/orders/OrderScreen'
import { OrdersTab } from './components/orders/OrdersTab'
import { TabIcon } from './components/TabIcon'
import { TablesTab } from './components/tables/TablesTab'
import { TeamTab } from './components/team/TeamTab'
import { useAppStore } from './context/useAppStore'
import { useAuth } from './context/useAuth'
import { canCreateOrder, visibleTabs } from './lib/permissions'
import type { DiningTable, TabId } from './types/models'

const TAB_LABEL: Record<TabId, string> = {
  vendas: 'Vendas',
  pedidos: 'Pedidos',
  mesas: 'Mesas',
  menu: 'Menu',
  equipe: 'Equipe',
}

export default function App() {
  const { profile } = useAuth()
  const { state, error, reload } = useAppStore()
  const tabs = useMemo(() => (profile ? visibleTabs(profile.role) : []), [profile])
  const [tab, setTab] = useState<TabId>('pedidos')
  const [helpOpen, setHelpOpen] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [tableDraft, setTableDraft] = useState<DiningTable | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  const [mainScrolled, setMainScrolled] = useState(false)

  const activeMember = useMemo(
    () => state.team.find((member) => member.id === state.activeMemberId) ?? profile,
    [profile, state.activeMemberId, state.team],
  )

  const currentTab = tabs.includes(tab) ? tab : (tabs[0] ?? 'pedidos')
  const canCreate = profile ? canCreateOrder(profile.role) : false

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0)
    setMainScrolled(false)
  }, [currentTab])

  if (error && state.categories.length === 0) {
    return (
      <div className="app-shell">
        <div className="empty empty-error">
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
        <div className="nav-side">
          <div className="avatar">{(activeMember?.name ?? 'B').slice(0, 1).toUpperCase()}</div>
        </div>
        <h1 className="nav-title">Brisa Mar</h1>
        <div className="nav-side end">
          <button type="button" className="nav-text-btn" onClick={() => setHelpOpen(true)}>
            Ajuda
          </button>
        </div>
      </header>

      <InstallBanner />
      {error && <div className="notice">{error}</div>}

      <main
        className="app-main"
        ref={mainRef}
        onScroll={(event) => setMainScrolled(event.currentTarget.scrollTop > 24)}
      >
        {currentTab === 'vendas' && <DashboardTab onOpen={(order) => setOrderId(order.id)} />}
        {currentTab === 'pedidos' && (
          <OrdersTab
            onOpen={(order) => setOrderId(order.id)}
            onCreate={() => {
              setTableDraft(null)
              setCreating(true)
            }}
            floatingCreate={mainScrolled}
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
              <TabIcon tab={entry} />
              {TAB_LABEL[entry]}
            </button>
          ))}
        </nav>
      )}

      {creating && canCreate && (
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
