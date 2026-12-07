-- 2026-12-07. What the invitation calls the celebration. Null = "Quinceañera"
-- (every invitation until now). First use: Jaidelyn Pertuz (Icon 7/24/2027)
-- is turning 16, so her mom asked for "Sweet 16". The page, the Spanish
-- version (?lang=es) and the link preview all read this column. invitations
-- is already readable through the publishable key, so no grant is needed.
alter table public.invitations add column if not exists celebration text;

update public.invitations set celebration = 'Sweet 16' where slug = 'jaidelyn-pertuz';
