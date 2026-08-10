import type {
  InvitationLookup,
  SubmitResult,
  CapRejection,
  ConfirmationResult,
} from './types'

export type { InvitationLookup, ConfirmationResult }
import { supabase, supabaseConfigured, rsvpDemoMode } from './supabase'

const NOT_CONFIGURED =
  'The RSVP is not configured yet. Set up Supabase credentials (see .env.example).'

export type RsvpApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }

// ---------------------------------------------------------------------------
// Guest-facing RPCs
// ---------------------------------------------------------------------------

export async function lookupInvitation(code: string): Promise<RsvpApiResult<InvitationLookup>> {
  if (!supabaseConfigured) {
    if (rsvpDemoMode) return { ok: true, data: demoLookup(code) }
    return { ok: false, error: NOT_CONFIGURED }
  }
  const { data, error } = await supabase!.rpc('get_invitation_by_code', { p_code: code })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as InvitationLookup }
}

export async function submitRsvp(
  invitationId: string,
  payload: {
    guestName: string
    email: string
    phone: string
    partySize: number
    guestNames: string[]
    dietaryNotes: string
  },
): Promise<RsvpApiResult<SubmitResult>> {
  if (!supabaseConfigured) {
    if (rsvpDemoMode) return { ok: true, data: { id: 'demo', status: 'pending', party_size: payload.partySize } }
    return { ok: false, error: NOT_CONFIGURED }
  }
  const { data, error } = await supabase!.rpc('submit_rsvp', {
    p_invitation_id: invitationId,
    p_guest_name: payload.guestName,
    p_email: payload.email,
    p_phone: payload.phone,
    p_party_size: payload.partySize,
    p_guest_names: JSON.stringify(payload.guestNames),
    p_dietary_notes: payload.dietaryNotes,
  })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as SubmitResult }
}

export async function lookupConfirmation(
  code: string,
): Promise<RsvpApiResult<ConfirmationResult>> {
  if (!supabaseConfigured) {
    if (rsvpDemoMode) {
      const demo = demoConfirmation(code)
      return { ok: true, data: demo }
    }
    return { ok: false, error: NOT_CONFIGURED }
  }
  const { data, error } = await supabase!.rpc('get_rsvp_by_confirmation', {
    p_code: code,
  })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as ConfirmationResult }
}

// ---------------------------------------------------------------------------
// Admin RPCs (require an authenticated session)
// ---------------------------------------------------------------------------

export async function acceptRsvp(rsvpId: string): Promise<RsvpApiResult<CapRejection>> {
  const { data, error } = await supabase!.rpc('accept_rsvp', { p_rsvp_id: rsvpId })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as CapRejection }
}

export async function declineRsvp(rsvpId: string): Promise<RsvpApiResult<{ ok: boolean }>> {
  const { data, error } = await supabase!.rpc('decline_rsvp', { p_rsvp_id: rsvpId })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as { ok: boolean } }
}

export async function resetRsvp(rsvpId: string): Promise<RsvpApiResult<{ ok: boolean }>> {
  const { data, error } = await supabase!.rpc('reset_rsvp', { p_rsvp_id: rsvpId })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as { ok: boolean } }
}

export async function upsertSetting(key: string, value: unknown): Promise<RsvpApiResult<{ ok: boolean }>> {
  const { data, error } = await supabase!.rpc('upsert_setting', {
    p_key: key,
    p_value: JSON.stringify(value),
  })
  if (error) return { ok: false, error: error.message }
  return { ok: true, data: data as { ok: boolean } }
}

// ---------------------------------------------------------------------------
// Demo data (used when VITE_RSVP_DEMO_MODE=true)
// ---------------------------------------------------------------------------

const demoRsvpStore: Record<
  string,
  { status: 'pending' | 'accepted' | 'declined'; partySize: number }
> = {}

function demoLookup(code: string): InvitationLookup {
  const normalized = code.trim().toUpperCase()
  const sample = demoCodes[normalized]
  if (!sample) return { found: false }

  const stored = demoRsvpStore[normalized]
  const confirmationCode =
    stored?.status === 'accepted' ? `DEMO-${normalized}` : null

  return {
    found: true,
    invitation: {
      id: `demo-${normalized}`,
      code: normalized,
      guest_name: sample.guestName,
      note: 'Demo invitation',
      family_id: 'demo-family',
      family_name: sample.familyName,
      max_slots: 100,
    },
    rsvp: stored
      ? {
          id: `demo-rsvp-${normalized}`,
          guest_name: sample.guestName,
          email: null,
          phone: null,
          party_size: stored.partySize,
          guest_names: [],
          dietary_notes: null,
          status: stored.status,
          confirmation_code: confirmationCode,
        }
      : null,
  }
}

export const demoCodes: Record<string, { guestName: string; familyName: string }> = {
  ADATEST: { guestName: 'Ada', familyName: 'Kemi\u2019s Family' },
  TUNTEST: { guestName: 'Tunde', familyName: 'Sole\u2019s Family' },
  CHITEST: { guestName: 'Chioma', familyName: 'Friends & Colleagues' },
}

export function demoSubmit(normalizedCode: string, partySize: number) {
  demoRsvpStore[normalizedCode] = { status: 'pending', partySize }
}

export function demoAccept(normalizedCode: string) {
  const stored = demoRsvpStore[normalizedCode]
  if (stored) stored.status = 'accepted'
}

export function demoDecline(normalizedCode: string) {
  const stored = demoRsvpStore[normalizedCode]
  if (stored) stored.status = 'declined'
}

function demoConfirmation(code: string): ConfirmationResult {
  const normalized = code.trim().toUpperCase()
  const stored = demoRsvpStore[normalized]
  if (!stored) return { found: false }
  return {
    found: true,
    status: stored.status,
    guest_name: demoCodes[normalized]?.guestName ?? 'Guest',
    party_size: stored.partySize,
    family_name: demoCodes[normalized]?.familyName ?? 'Demo family',
    confirmation_code:
      stored.status === 'accepted' ? `DEMO-${normalized}` : undefined,
  }
}