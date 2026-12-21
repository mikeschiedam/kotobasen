-- Kotobasen: tabel voor de voortgang per gebruiker.
-- Plak dit in Supabase onder "SQL Editor" en klik op "Run".
-- Je kunt het veilig vaker uitvoeren.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row Level Security: iedereen ziet en wijzigt alleen zijn eigen rij.
alter table public.progress enable row level security;

drop policy if exists "Eigen voortgang lezen" on public.progress;
create policy "Eigen voortgang lezen"
  on public.progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Eigen voortgang toevoegen" on public.progress;
create policy "Eigen voortgang toevoegen"
  on public.progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Eigen voortgang bijwerken" on public.progress;
create policy "Eigen voortgang bijwerken"
  on public.progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Eigen voortgang verwijderen" on public.progress;
create policy "Eigen voortgang verwijderen"
  on public.progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);
