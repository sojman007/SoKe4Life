export type RsvpStatus = 'pending' | 'accepted' | 'declined'

export type FamilyRow = {
  id: string
  name: string
  max_slots: number | null
  created_at: string
}

export type InvitationRow = {
  id: string
  code: string
  family_id: string
  guest_name: string
  note: string | null
  created_at: string
}

export type RsvpRow = {
  id: string
  invitation_id: string
  guest_name: string
  email: string | null
  phone: string | null
  party_size: number
  guest_names: string[]
  dietary_notes: string | null
  status: RsvpStatus
  confirmation_code: string | null
  reviewed_at: string | null
  reviewed_by: string | null
  created_at: string
  updated_at: string
}

export type InvitationLookup = {
  found: boolean
  invitation?: {
    id: string
    code: string
    guest_name: string
    note: string | null
    family_id: string
    family_name: string
    max_slots: number | null
  }
  rsvp?: {
    id: string
    guest_name: string
    email: string | null
    phone: string | null
    party_size: number
    guest_names: string[]
    dietary_notes: string | null
    status: RsvpStatus
    confirmation_code: string | null
  } | null
}

export type SubmitResult = {
  id: string
  status: RsvpStatus
  party_size: number
}

export type CapRejection =
  | { ok: false; reason: 'family_cap' | 'global_cap'; used: number; limit: number; requested: number }
  | { ok: true; id: string; confirmation_code: string }

export type ConfirmationResult = {
  found: boolean
  status?: RsvpStatus
  guest_name?: string
  party_size?: number
  family_name?: string
  confirmation_code?: string
}

export type AdminFamily = {
  id: string
  name: string
  max_slots: number | null
  used_slots: number
  pending_count: number
}

export type AdminRsvp = {
  id: string
  invitation_id: string
  guest_name: string
  email: string | null
  phone: string | null
  party_size: number
  guest_names: string[]
  dietary_notes: string | null
  status: RsvpStatus
  confirmation_code: string | null
  created_at: string
  invitation_code: string
  invited_name: string
  family_name: string
}

export type AdminDashboard = {
  families: AdminFamily[]
  rsvps: AdminRsvp[]
  settings: Record<string, unknown>
  totals: {
    accepted: number
    pending: number
    declined: number
  }
}

type Json = Record<string, unknown>

export interface Database {
  public: {
    Tables: {
      families: {
        Row: FamilyRow
        Insert: Partial<FamilyRow> & { name: string }
        Update: Partial<FamilyRow>
        Relationships: never[]
      }
      invitations: {
        Row: InvitationRow
        Insert: Partial<InvitationRow> & { code: string; family_id: string; guest_name: string }
        Update: Partial<InvitationRow>
        Relationships: never[]
      }
      rsvps: {
        Row: RsvpRow
        Insert: Partial<RsvpRow> & { invitation_id: string; guest_name: string; party_size: number }
        Update: Partial<RsvpRow>
        Relationships: never[]
      }
      settings: {
        Row: { key: string; value: Json; updated_at: string }
        Insert: { key: string; value: Json }
        Update: Partial<{ key: string; value: Json }>
        Relationships: never[]
      }
    }
    Views: Record<string, never>
    Functions: {
      get_invitation_by_code: {
        Args: { p_code: string }
        Returns: InvitationLookup
      }
      get_rsvp_by_confirmation: {
        Args: { p_code: string }
        Returns: ConfirmationResult
      }
      submit_rsvp: {
        Args: {
          p_invitation_id: string
          p_guest_name: string
          p_email: string
          p_phone: string
          p_party_size: number
          p_guest_names: string
          p_dietary_notes: string
        }
        Returns: SubmitResult
      }
      accept_rsvp: {
        Args: { p_rsvp_id: string }
        Returns: CapRejection
      }
      decline_rsvp: {
        Args: { p_rsvp_id: string }
        Returns: { ok: boolean }
      }
      reset_rsvp: {
        Args: { p_rsvp_id: string }
        Returns: { ok: boolean }
      }
      upsert_setting: {
        Args: { p_key: string; p_value: string }
        Returns: { ok: boolean }
      }
      get_admin_dashboard: {
        Args: Record<string, never>
        Returns: AdminDashboard
      }
    }
  }
}