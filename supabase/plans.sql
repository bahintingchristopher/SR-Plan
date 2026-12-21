create extension if not exists pgcrypto;

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Self-Reliance Plan',
  form_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.plans enable row level security;

drop policy if exists "Users can view own plan" on public.plans;
create policy "Users can view own plan"
  on public.plans for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own plan" on public.plans;
create policy "Users can insert own plan"
  on public.plans for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own plan" on public.plans;
create policy "Users can update own plan"
  on public.plans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
