-- SoKe 4 Life — core schema
-- Tables: families, invitations, rsvps, settings

create type public.rsvp_status as enum ('pending', 'accepted', 'declined');

-- Families: guest groupings with a configurable seat cap
create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  -- Maximum seats allocatable to this family (config-driven). Null = uncapped.
  max_slots integer,
  created_at timestamptz not null default now()
);

-- Invitations: one unique code per invitee, tied to a family
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{4,16}$'),
  family_id uuid not null references public.families(id),
  guest_name text not null,
  note text,
  created_at timestamptz not null default now()
);

-- RSVPs: guest responses. One per invitation.
create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null unique references public.invitations(id),
  guest_name text not null,
  email text,
  phone text,
  party_size integer not null check (party_size >= 1),
  guest_names jsonb not null default '[]'::jsonb,
  dietary_notes text,
  status public.rsvp_status not null default 'pending',
  -- Issued on acceptance; QR invitation card encodes this token.
  confirmation_code text unique,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Global configuration (e.g. guest cap). Stored as jsonb for flexibility.
create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create index invitations_code_idx on public.invitations(code);
create index rsvps_invitation_idx on public.rsvps(invitation_id);
create index rsvps_status_idx on public.rsvps(status);