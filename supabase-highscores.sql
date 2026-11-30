-- Bestenliste für "Dirk und die Pumpen"
-- In Supabase: links "SQL Editor" öffnen, alles hier einfügen, "Run" klicken.
create table if not exists public.highscores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 16),
  score integer not null check (score between 1 and 200000),
  level smallint not null check (level between 1 and 10),
  created_at timestamptz not null default now()
);
alter table public.highscores enable row level security;
-- Jeder darf die Liste lesen und neue Einträge hinzufügen, aber nichts ändern oder löschen.
create policy "Bestenliste lesen" on public.highscores for select to anon using (true);
create policy "Eintrag hinzufügen" on public.highscores for insert to anon with check (true);
-- Danach bitte auch supabase-sicherheit.sql ausführen.
