import type { TabId } from '../types/models'

type TabIconProps = {
  tab: TabId
}

export function TabIcon({ tab }: TabIconProps) {
  if (tab === 'vendas') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 19h16" />
        <path d="M7 16V10" />
        <path d="M12 16V7" />
        <path d="M17 16v-4" />
      </svg>
    )
  }

  if (tab === 'pedidos') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M7 4h10v16H7z" />
        <path d="M9 8h6M9 12h6M9 16h4" />
      </svg>
    )
  }

  if (tab === 'mesas') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </svg>
    )
  }

  if (tab === 'menu') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 6h14M5 12h14M5 18h10" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3" />
      <path d="M4 19c.6-3 2.6-4.5 5-4.5S13.4 16 14 19" />
      <circle cx="16.5" cy="9" r="2.4" />
      <path d="M15 19c.4-2.2 1.8-3.4 3.6-3.4 1.5 0 2.7.8 3.4 2.2" />
    </svg>
  )
}
