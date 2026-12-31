import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  hasStaffAccounts,
  loadCurrentProfile,
  signOutStaff,
  type StaffProfile,
} from '../lib/auth/accounts'
import { getSupabase } from '../lib/supabase'
import { AuthContext, type AuthValue } from './authContext'

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Não foi possível validar o acesso.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [hasAccounts, setHasAccounts] = useState(false)
  const [profile, setProfile] = useState<StaffProfile | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const accountsExist = await hasStaffAccounts()
      setHasAccounts(accountsExist)

      const { data } = await getSupabase().auth.getSession()
      if (!data.session) {
        setProfile(null)
        setError(null)
        return
      }

      const current = await loadCurrentProfile()
      if (!current || !current.active) {
        await signOutStaff()
        setProfile(null)
        setError('Esta conta está desativada.')
        return
      }

      setProfile(current)
      setError(null)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    void refresh()

    const { data } = getSupabase().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setProfile(null)
        return
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        void refresh()
      }
    })

    return () => {
      data.subscription.unsubscribe()
    }
  }, [refresh])

  const value = useMemo<AuthValue>(
    () => ({
      ready,
      hasAccounts,
      profile,
      error,
      refresh,
      logout: async () => {
        await signOutStaff()
        setProfile(null)
      },
    }),
    [error, hasAccounts, profile, ready, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
