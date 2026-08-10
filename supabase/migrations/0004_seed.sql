-- Seed data: sample families, invitations, and default settings.
-- Replace or extend these with your real guest list before going live.

insert into public.settings (key, value) values
  ('global_guest_cap', '400'::jsonb)
on conflict (key) do nothing;

-- Families (adjust max_slots to match your allocation)
insert into public.families (name, max_slots) values
  ('Sole\u2019s Family', 100),
  ('Kemi\u2019s Family', 100),
  ('Friends & Colleagues', 150),
  ('Extended Network', 50)
on conflict (name) do nothing;

-- Sample invitations (generate real codes per guest when ready)
insert into public.invitations (code, family_id, guest_name, note)
select
  inv.code,
  f.id,
  inv.guest_name,
  inv.note
from (
  values
    ('ADAEZE01', 'Kemi\u2019s Family', 'Aunty Ada', 'Sample \u2014 replace'),
    ('TUNDE02', 'Sole\u2019s Family', 'Uncle Tunde', 'Sample \u2014 replace'),
    ('CHIOMA03', 'Friends & Colleagues', 'Chioma', 'Sample \u2014 replace'),
    ('EMMY04', 'Friends & Colleagues', 'Emeka', 'Sample \u2014 replace'),
    ('BOLA05', 'Extended Network', 'Bola', 'Sample \u2014 replace')
) as inv(code, family_name, guest_name, note)
join public.families f on f.name = inv.family_name
on conflict (code) do nothing;