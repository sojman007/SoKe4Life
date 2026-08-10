-- Row Level Security
-- Guests (anonymous) interact ONLY through the RPC functions below.
-- Authenticated users (the couple) may administer all tables.

alter table public.families enable row level security;
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;
alter table public.settings enable row level security;

-- Admins (authenticated users) have full access
create policy "authenticated full access on families"
  on public.families for all to authenticated using (true) with check (true);

create policy "authenticated full access on invitations"
  on public.invitations for all to authenticated using (true) with check (true);

create policy "authenticated full access on rsvps"
  on public.rsvps for all to authenticated using (true) with check (true);

create policy "authenticated full access on settings"
  on public.settings for all to authenticated using (true) with check (true);

-- No direct anon access to any table; anon only via security definer functions.
create policy "no anon family access"
  on public.families for all using (false);

create policy "no anon invitation access"
  on public.invitations for all using (false);

create policy "no anon rsvp access"
  on public.rsvps for all using (false);

create policy "no anon settings access"
  on public.settings for all using (false);