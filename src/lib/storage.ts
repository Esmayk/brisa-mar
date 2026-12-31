import {
  createInitialItems,
  createInitialTables,
  INITIAL_CATEGORIES,
  INITIAL_EXTRAS,
} from '../data/catalog'
import type { AppState } from '../types/models'

const STORAGE_KEY = 'brisa-mar:state'
const STORAGE_VERSION = 1

type StoredPayload = {
  version: number
  state: AppState
}

export function createInitialState(): AppState {
  return {
    categories: INITIAL_CATEGORIES,
    items: createInitialItems(),
    extras: INITIAL_EXTRAS,
    tables: createInitialTables(),
    team: [],
    orders: [],
    nextOrderNumber: 1,
    activeMemberId: null,
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()

    const parsed = JSON.parse(raw) as StoredPayload
    if (parsed.version !== STORAGE_VERSION || !parsed.state) {
      return createInitialState()
    }

    return {
      ...createInitialState(),
      ...parsed.state,
    }
  } catch {
    return createInitialState()
  }
}

export function saveState(state: AppState): void {
  const payload: StoredPayload = {
    version: STORAGE_VERSION,
    state,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}
