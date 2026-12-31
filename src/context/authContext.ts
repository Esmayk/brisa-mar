import { createContext } from 'react'
import type { StaffProfile } from '../lib/auth/accounts'

export type AuthValue = {
  ready: boolean
  hasAccounts: boolean
  profile: StaffProfile | null
  error: string | null
  refresh: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthValue | null>(null)
