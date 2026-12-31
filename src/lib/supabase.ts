import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const AUTH_STORAGE_KEY = 'brisa-mar-auth'

let client: SupabaseClient | null = null

function readConfig(): { url: string; key: string } {
  const url = import.meta.env.DB_URL
  const key = import.meta.env.DB_API_KEY

  if (!url || !key) {
    throw new Error('Configure DB_URL e DB_API_KEY no arquivo .env')
  }

  return { url, key }
}

export function getSupabase(): SupabaseClient {
  if (client) return client

  const { url, key } = readConfig()
  client = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: AUTH_STORAGE_KEY,
    },
  })
  return client
}

export function createSignupClient(): SupabaseClient {
  const { url, key } = readConfig()
  const memory = new Map<string, string>()

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storage: {
        getItem: (storageKey) => memory.get(storageKey) ?? null,
        setItem: (storageKey, value) => {
          memory.set(storageKey, value)
        },
        removeItem: (storageKey) => {
          memory.delete(storageKey)
        },
      },
    },
  })
}
