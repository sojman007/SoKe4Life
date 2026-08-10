-- RPC functions.
-- Guests (anon) and admins (authenticated) call these. They are SECURITY DEFINER
-- so they can read/write tables that RLS otherwise blocks for anon.

-- Returns the invitation matching a code, with its family allocation and any existing RSVP.
create or replace function public.get_invitation_by_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invitation public.invitations;
  v_family public.families;
  v_rsvp public.rsvps;
begin
  select * into v_invitation from public.invitations where code = upper(trim(p_code));
  if not found then
    return jsonb_build_object('found', false);
  end if;

  select * into v_family from public.families where id = v_invitation.family_id;
  select * into v_rsvp from public.rsvps where invitation_id = v_invitation.id;

  return jsonb_build_object(
    'found', true,
    'invitation', jsonb_build_object(
      'id', v_invitation.id,
      'code', v_invitation.code,
      'guest_name', v_invitation.guest_name,
      'note', v_invitation.note,
      'family_id', v_family.id,
      'family_name', v_family.name,
      'max_slots', v_family.max_slots
    ),
    'rsvp', case when v_rsvp is not null then
      jsonb_build_object(
        'id', v_rsvp.id,
        'guest_name', v_rsvp.guest_name,
        'email', v_rsvp.email,
        'phone', v_rsvp.phone,
        'party_size', v_rsvp.party_size,
        'guest_names', v_rsvp.guest_names,
        'dietary_notes', v_rsvp.dietary_notes,
        'status', v_rsvp.status,
        'confirmation_code', v_rsvp.confirmation_code
      )
    else null end
  );
end;
$$;

-- Creates a fresh RSVP for an invitation, or updates the existing one.
-- Any re-submission resets status to 'pending' so the couple re-reviews it.
create or replace function public.submit_rsvp(
  p_invitation_id uuid,
  p_guest_name text,
  p_email text,
  p_phone text,
  p_party_size integer,
  p_guest_names jsonb,
  p_dietary_notes text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rsvp public.rsvps;
  v_invitation public.invitations;
begin
  select * into v_invitation from public.invitations where id = p_invitation_id;
  if not found then
    raise exception 'invitation_not_found';
  end if;

  if p_party_size < 1 then
    raise exception 'invalid_party_size';
  end if;

  select * into v_rsvp from public.rsvps where invitation_id = p_invitation_id;
  if not found then
    insert into public.rsvps (
      invitation_id, guest_name, email, phone, party_size, guest_names,
      dietary_notes, status
    ) values (
      p_invitation_id, p_guest_name, p_email, p_phone, p_party_size,
      coalesce(p_guest_names, '[]'::jsonb), p_dietary_notes, 'pending'
    )
    returning * into v_rsvp;
  else
    update public.rsvps
    set guest_name = p_guest_name,
        email = p_email,
        phone = p_phone,
        party_size = p_party_size,
        guest_names = coalesce(p_guest_names, '[]'::jsonb),
        dietary_notes = p_dietary_notes,
        status = 'pending',
        confirmation_code = null,
        reviewed_at = null,
        reviewed_by = null,
        updated_at = now()
    where id = v_rsvp.id
    returning * into v_rsvp;
  end if;

  return jsonb_build_object(
    'id', v_rsvp.id,
    'status', v_rsvp.status,
    'party_size', v_rsvp.party_size
  );
end;
$$;

-- Atomically accepts an RSVP, enforcing family and global slot caps.
-- Caller must pass the global cap; the family cap is read from the row.
create or replace function public.accept_rsvp(p_rsvp_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rsvp public.rsvps;
  v_invitation public.invitations;
  v_family public.families;
  v_used_family integer;
  v_used_global integer;
  v_global_cap integer;
  v_cap_setting jsonb;
begin
  select * into v_rsvp from public.rsvps where id = p_rsvp_id;
  if not found then
    raise exception 'rsvp_not_found';
  end if;

  -- Lock the family row so two concurrent reviews cannot over-allocate.
  select * into v_invitation from public.invitations where id = v_rsvp.invitation_id;
  select * into v_family from public.families where id = v_invitation.family_id for update;

  select sum(party_size) into v_used_family
  from public.rsvps
  where invitation_id in (select id from public.invitations where family_id = v_family.id)
    and status = 'accepted'
    and id <> v_rsvp.id;

  select value into v_cap_setting from public.settings where key = 'global_guest_cap';
  v_global_cap := (v_cap_setting->>'value')::integer;
  if v_global_cap is null then
    v_global_cap := 400;
  end if;

  select sum(party_size) into v_used_global
  from public.rsvps
  where status = 'accepted' and id <> v_rsvp.id;

  v_used_family := coalesce(v_used_family, 0);
  v_used_global := coalesce(v_used_global, 0);

  if v_family.max_slots is not null and (v_used_family + v_rsvp.party_size) > v_family.max_slots then
    return jsonb_build_object(
      'ok', false,
      'reason', 'family_cap',
      'used', v_used_family,
      'limit', v_family.max_slots,
      'requested', v_rsvp.party_size
    );
  end if;

  if (v_used_global + v_rsvp.party_size) > v_global_cap then
    return jsonb_build_object(
      'ok', false,
      'reason', 'global_cap',
      'used', v_used_global,
      'limit', v_global_cap,
      'requested', v_rsvp.party_size
    );
  end if;

  update public.rsvps
  set status = 'accepted',
      confirmation_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
      reviewed_at = now(),
      reviewed_by = auth.uid(),
      updated_at = now()
  where id = v_rsvp.id
  returning * into v_rsvp;

  return jsonb_build_object('ok', true, 'id', v_rsvp.id, 'confirmation_code', v_rsvp.confirmation_code);
end;
$$;

-- Declines an RSVP, releasing any held intent and leaving slots untouched.
create or replace function public.decline_rsvp(p_rsvp_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rsvp public.rsvps;
begin
  update public.rsvps
  set status = 'declined',
      confirmation_code = null,
      reviewed_at = now(),
      reviewed_by = auth.uid(),
      updated_at = now()
  where id = p_rsvp_id
  returning * into v_rsvp;

  if not found then
    raise exception 'rsvp_not_found';
  end if;

  return jsonb_build_object('ok', true, 'id', v_rsvp.id);
end;
$$;

-- Reverts an accepted RSVP back to pending (e.g. a guest corrected their response).
create or replace function public.reset_rsvp(p_rsvp_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rsvp public.rsvps;
begin
  update public.rsvps
  set status = 'pending',
      confirmation_code = null,
      reviewed_at = null,
      reviewed_by = null,
      updated_at = now()
  where id = p_rsvp_id
  returning * into v_rsvp;

  if not found then
    raise exception 'rsvp_not_found';
  end if;

  return jsonb_build_object('ok', true, 'id', v_rsvp.id);
end;
$$;

-- Verifies a confirmation code at the door; returns guest and party details.
create or replace function public.get_rsvp_by_confirmation(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rsvp public.rsvps;
  v_family public.families;
  v_invitation public.invitations;
begin
  select * into v_rsvp from public.rsvps
  where confirmation_code = upper(trim(p_code));
  if not found then
    return jsonb_build_object('found', false);
  end if;

  select * into v_invitation from public.invitations where id = v_rsvp.invitation_id;
  select * into v_family from public.families where id = v_invitation.family_id;

  return jsonb_build_object(
    'found', true,
    'status', v_rsvp.status,
    'guest_name', v_rsvp.guest_name,
    'party_size', v_rsvp.party_size,
    'family_name', v_family.name,
    'confirmation_code', v_rsvp.confirmation_code
  );
end;
$$;

-- Upserts a global setting (config-driven guest cap, etc.)
create or replace function public.upsert_setting(p_key text, p_value jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.settings (key, value, updated_at)
  values (p_key, p_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  return jsonb_build_object('ok', true, 'key', p_key);
end;
$$;

-- Grants
revoke all on function public.get_invitation_by_code(text) from public;
grant execute on function public.get_invitation_by_code(text) to anon, authenticated;

revoke all on function public.get_rsvp_by_confirmation(text) from public;
grant execute on function public.get_rsvp_by_confirmation(text) to anon, authenticated;

revoke all on function public.submit_rsvp(uuid, text, text, text, integer, jsonb, text) from public;
grant execute on function public.submit_rsvp(uuid, text, text, text, integer, jsonb, text) to anon, authenticated;

revoke all on function public.accept_rsvp(uuid) from public;
grant execute on function public.accept_rsvp(uuid) to authenticated;

revoke all on function public.decline_rsvp(uuid) from public;
grant execute on function public.decline_rsvp(uuid) to authenticated;

revoke all on function public.reset_rsvp(uuid) from public;
grant execute on function public.reset_rsvp(uuid) to authenticated;

revoke all on function public.upsert_setting(text, jsonb) from public;
grant execute on function public.upsert_setting(text, jsonb) to authenticated;