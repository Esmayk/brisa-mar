import type { TabId, TeamRole } from '../types/models'

export function canManageCatalog(role: TeamRole): boolean {
  return role === 'gerente'
}

export function canManageTables(role: TeamRole): boolean {
  return role === 'gerente'
}

export function canManageTeam(role: TeamRole): boolean {
  return role === 'gerente'
}

export function canCreateOrder(role: TeamRole): boolean {
  return role !== 'cozinha'
}

export function canEditOrder(role: TeamRole): boolean {
  return role !== 'cozinha'
}

export function canCloseOrder(role: TeamRole): boolean {
  return role === 'gerente' || role === 'caixa'
}

export function canSeeClosedOrders(role: TeamRole): boolean {
  return role !== 'cozinha'
}

export function visibleTabs(role: TeamRole): TabId[] {
  if (role === 'cozinha') return ['pedidos']
  if (role === 'gerente') return ['pedidos', 'mesas', 'menu', 'equipe']
  return ['pedidos', 'mesas', 'menu']
}
