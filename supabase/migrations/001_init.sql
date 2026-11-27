-- Pulse CRM schema
-- Every row belongs to the signed-in user; Row Level Security keeps each user's data private.

create extension if not exists "pgcrypto";

-- Contacts ------------------------------------------------------------------
create table if not exists public.contacts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  email       text,
  phone       text,
  company     text,
  title       text,
  created_at  timestamptz not null default now()
);

-- Deals -----------------------------------------------------------------------
create table if not exists public.deals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title           text not null check (char_length(title) between 1 and 160),
  value           numeric(12, 2) not null default 0 check (value >= 0),
  stage           text not null default 'lead'
                  check (stage in ('lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost')),
  contact_id      uuid references public.contacts (id) on delete set null,
  expected_close  date,
  closed_at       timestamptz,
  created_at      timestamptz not null default now()
);

-- Tasks -----------------------------------------------------------------------
create table if not exists public.tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  due_date    date,
  done        boolean not null default false,
  deal_id     uuid references public.deals (id) on delete set null,
  created_at  timestamptz not null default now()
);

create index if not exists contacts_user_idx on public.contacts (user_id);
create index if not exists deals_user_stage_idx on public.deals (user_id, stage);
create index if not exists tasks_user_done_idx on public.tasks (user_id, done);

-- Keep closed_at in sync with the stage -----------------------------------------
create or replace function public.set_deal_closed_at()
returns trigger
language plpgsql
as $$
begin
  if new.stage in ('won', 'lost') and (tg_op = 'INSERT' or old.stage is distinct from new.stage) then
    new.closed_at := coalesce(new.closed_at, now());
  elsif new.stage not in ('won', 'lost') then
    new.closed_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists deals_closed_at on public.deals;
create trigger deals_closed_at
  before insert or update on public.deals
  for each row execute function public.set_deal_closed_at();

-- Row Level Security --------------------------------------------------------------
alter table public.contacts enable row level security;
alter table public.deals    enable row level security;
alter table public.tasks    enable row level security;

do $$
declare t text;
begin
  foreach t in array array['contacts', 'deals', 'tasks'] loop
    execute format('drop policy if exists "own rows: select" on public.%I', t);
    execute format('drop policy if exists "own rows: insert" on public.%I', t);
    execute format('drop policy if exists "own rows: update" on public.%I', t);
    execute format('drop policy if exists "own rows: delete" on public.%I', t);

    execute format('create policy "own rows: select" on public.%I for select to authenticated using (user_id = auth.uid())', t);
    execute format('create policy "own rows: insert" on public.%I for insert to authenticated with check (user_id = auth.uid())', t);
    execute format('create policy "own rows: update" on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create policy "own rows: delete" on public.%I for delete to authenticated using (user_id = auth.uid())', t);
  end loop;
end $$;
