-- Admin dashboard aggregation: families with usage, RSVPs with invitation
-- context, and global settings. Requires an authenticated session (RLS allows
-- authenticated users to read all tables; this function is SECURITY DEFINER).

create or replace function public.get_admin_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_families jsonb;
  v_rsvps jsonb;
  v_settings jsonb;
  v_totals jsonb;
begin
  select jsonb_agg(
    jsonb_build_object(
      'id', f.id,
      'name', f.name,
      'max_slots', f.max_slots,
      'used_slots', coalesce(
        (select sum(r.party_size) from public.rsvps r
         join public.invitations i on i.id = r.invitation_id
         where i.family_id = f.id and r.status = 'accepted'), 0
      ),
      'pending_count', (
        select count(*) from public.rsvps r
        join public.invitations i on i.id = r.invitation_id
        where i.family_id = f.id and r.status = 'pending'
      )
    )
    order by f.name
  ) into v_families from public.families f;

  select jsonb_agg(
    jsonb_build_object(
      'id', r.id,
      'invitation_id', r.invitation_id,
      'guest_name', r.guest_name,
      'email', r.email,
      'phone', r.phone,
      'party_size', r.party_size,
      'guest_names', r.guest_names,
      'dietary_notes', r.dietary_notes,
      'status', r.status,
      'confirmation_code', r.confirmation_code,
      'created_at', r.created_at,
      'invitation_code', i.code,
      'invited_name', i.guest_name,
      'family_name', f.name
    )
    order by r.created_at desc
  ) into v_rsvps from public.rsvps r
  join public.invitations i on i.id = r.invitation_id
  join public.families f on f.id = i.family_id;

  select jsonb_object_agg(s.key, s.value) into v_settings
  from public.settings s;

  select jsonb_build_object(
    'accepted', coalesce(sum(r.party_size) filter (where r.status = 'accepted'), 0),
    'pending', coalesce(count(*) filter (where r.status = 'pending'), 0),
    'declined', coalesce(count(*) filter (where r.status = 'declined'), 0)
  ) into v_totals from public.rsvps r;

  return jsonb_build_object(
    'families', coalesce(v_families, '[]'::jsonb),
    'rsvps', coalesce(v_rsvps, '[]'::jsonb),
    'settings', coalesce(v_settings, '{}'::jsonb),
    'totals', v_totals
  );
end;
$$;

revoke all on function public.get_admin_dashboard() from public;
grant execute on function public.get_admin_dashboard() to authenticated;