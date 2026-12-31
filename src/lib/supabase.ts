import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (client) return client

  const url = import.meta.env.DB_URL
  const key = import.meta.env.DB_API_KEY

  if (!url || !key) {
    throw new Error('Configure DB_URL e DB_API_KEY no arquivo .env')
  }

  client = createClient(url, key)
  return client
}
