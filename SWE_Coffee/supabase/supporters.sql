-- Optional public demo board. Run once in a new Supabase project.
create table public.supporters (
  id integer generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 50 and name ~ '[^[:space:]]'),
  message text not null default '' check (char_length(message) <= 280),
  cups smallint not null check (cups in (1, 2, 4))
);
alter table public.supporters enable row level security;
revoke all on public.supporters from public, anon, authenticated;
grant select, insert (name, message, cups) on public.supporters to anon;
create policy "Public board" on public.supporters for select to anon using (true);
create policy "New coffee" on public.supporters for insert to anon with check (true);
