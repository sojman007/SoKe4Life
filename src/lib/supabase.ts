import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const demoModeRaw = import.meta.env.VITE_RSVP_DEMO_MODE

export const rsvpDemoMode: boolean =
  demoModeRaw === 'true' || demoModeRaw === '1'
export const supabaseConfigured: boolean = Boolean(url && anonKey)

function buildClient(): SupabaseClient<Database> | null {
  if (!url || !anonKey) return null
  return createClient<Database>(url, anonKey)
}

export const supabase = buildClient()