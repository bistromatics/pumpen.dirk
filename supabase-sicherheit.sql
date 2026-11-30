-- Sicherheits-Update für die Bestenliste von "Dirk und die Pumpen"
-- In Supabase: links "SQL Editor" öffnen, alles hier einfügen, "Run" klicken.
-- Kann gefahrlos mehrmals ausgeführt werden. Bestehende Einträge bleiben erhalten.

-- 1) Höhere Punktgrenze: Die Endlos-Level erlauben mehr als 5000 Punkte.
alter table public.highscores drop constraint if exists highscores_score_check;
alter table public.highscores add constraint highscores_score_check check (score between 1 and 200000);

-- 2) Namen ohne Steuerzeichen und nicht nur aus Leerzeichen.
alter table public.highscores drop constraint if exists highscores_name_clean;
alter table public.highscores add constraint highscores_name_clean check (name !~ '[[:cntrl:]]' and btrim(name) <> '');

-- 3) Spam-Bremse: höchstens 20 neue Einträge pro Minute insgesamt.
--    Außerdem setzt die Datenbank das Datum selbst, es kann nicht gefälscht werden.
create or replace function public.highscores_rate_limit() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.highscores where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Zu viele Einträge, bitte kurz warten';
  end if;
  new.created_at := now();
  return new;
end
$$;
drop trigger if exists highscores_rate_limit on public.highscores;
create trigger highscores_rate_limit before insert on public.highscores
  for each row execute function public.highscores_rate_limit();

-- 4) Besucher dürfen nur lesen und Name, Punkte und Level eintragen. Nichts ändern, nichts löschen.
revoke all on public.highscores from anon, authenticated;
grant select on public.highscores to anon;
grant insert (name, score, level) on public.highscores to anon;
