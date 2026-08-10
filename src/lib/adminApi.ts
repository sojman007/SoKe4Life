import type { AdminDashboard } from './types'
import { supabase, supabaseConfigured, rsvpDemoMode } from './supabase'
import { demoAllRsvps, demoGetFamilies, demoSetStatus } from './demoStore'

export type AdminApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }

const NOT_CONFIGURED =
  'Admin requires a configured Supabase project (see .env.example).'

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function adminSignIn(email: string, password: string): Promise<AdminApiResult<null>> {
  if (!supabaseConfigured) {
    if (rsvpDemoMode) return { ok: true, data: null }
    return { ok: false, error: NOT_CONFIGURED }
  }
  const { error } = await supabase!.auth.signInWithPassword({ email, password })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: null }
}

export async function adminSignOut(): Promise<void> {
  if (supabaseConfigured) {
    await supabase!.auth.signOut()
  }
}

export async function getAdminSession(): Promise<string | null> {
  if (!supabaseConfigured) return rsvpDemoMode ? 'demo-session' : null
  const { data } = await supabase!.auth.getSession()
  return data.session?.access_token ?? null
}

// ---------------------------------------------------------------------------
// Dashboard data
// ---------------------------------------------------------------------------

export async function getAdminDashboard(): Promise<AdminApiResult<AdminDashboard>> {
  if (!supabaseConfigured) {
    if (rsvpDemoMode) return { ok: true, data: demoDashboard() }
    return { ok: false, error: NOT_CONFIGURED }
  }
  const { data, error } = await supabase!.rpc('get_admin_dashboard')
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as AdminDashboard }
}

export async function adminAcceptRsvp(
  rsvpId: string,
  demoCode?: string,
): Promise<AdminApiResult<{ ok: boolean }>> {
  if (!supabaseConfigured) {
    if (demoCode) demoSetStatus(demoCode, 'accepted')
    return { ok: true, data: { ok: true } }
  }
  const { data, error } = await supabase!.rpc('accept_rsvp', { p_rsvp_id: rsvpId })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as { ok: boolean } }
}

export async function adminDeclineRsvp(
  rsvpId: string,
  demoCode?: string,
): Promise<AdminApiResult<{ ok: boolean }>> {
  if (!supabaseConfigured) {
    if (demoCode) demoSetStatus(demoCode, 'declined')
    return { ok: true, data: { ok: true } }
  }
  const { data, error } = await supabase!.rpc('decline_rsvp', { p_rsvp_id: rsvpId })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as { ok: boolean } }
}

export async function adminUpdateFamilySlots(
  familyId: string,
  maxSlots: number | null,
): Promise<AdminApiResult<null>> {
  if (!supabaseConfigured) {
    return { ok: true, data: null }
  }
  const { error } = await supabase!
    .from('families')
    .update({ max_slots: maxSlots })
    .eq('id', familyId)
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: null }
}

export async function adminUpdateGlobalCap(cap: number): Promise<AdminApiResult<null>> {
  if (!supabaseConfigured) {
    return { ok: true, data: null }
  }
  const { error } = await supabase!.rpc('upsert_setting', {
    p_key: 'global_guest_cap',
    p_value: JSON.stringify(cap),
  })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: null }
}

// ---------------------------------------------------------------------------
// Demo dashboard (used when VITE_RSVP_DEMO_MODE=true)
// ---------------------------------------------------------------------------

function demoDashboard(): AdminDashboard {
  const rsvps = demoAllRsvps().map((r) => ({
    id: r.id,
    invitation_id: `inv-${r.invitationCode}`,
    guest_name: r.guestName,
    email: null,
    phone: null,
    party_size: r.partySize,
    guest_names: [] as string[],
    dietary_notes: null,
    status: r.status,
    confirmation_code: r.status === 'accepted' ? `DEMO-${r.invitationCode}` : null,
    created_at: new Date().toISOString(),
    invitation_code: r.invitationCode,
    invited_name: r.guestName,
    family_name: r.familyName,
  }))

  const families = demoGetFamilies().map((f) => ({
    id: f.id,
    name: f.name,
    max_slots: f.maxSlots,
    used_slots: rsvps
      .filter((r) => r.family_name === f.name && r.status === 'accepted')
      .reduce((sum, r) => sum + r.party_size, 0),
    pending_count: rsvps.filter((r) => r.family_name === f.name && r.status === 'pending').length,
  }))

  return {
    families,
    rsvps,
    settings: { global_guest_cap: 400 },
    totals: {
      accepted: rsvps.filter((r) => r.status === 'accepted').reduce((s, r) => s + r.party_size, 0),
      pending: rsvps.filter((r) => r.status === 'pending').length,
      declined: rsvps.filter((r) => r.status === 'declined').length,
    },
  }
}