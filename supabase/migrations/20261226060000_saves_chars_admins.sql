-- 유저별 저장. 한 사람당 한 줄이고 본인만 읽고 쓸 수 있다
create table public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 200000),
  rev bigint not null default 1,          -- 저장할 때마다 1씩 오름. 다른 기기의 새 기록을 덮어쓰지 않으려고 비교한다
  writer text not null default '' check (length(writer) <= 40),
  updated_at timestamptz not null default now()
);

create function public.bump_save() returns trigger language plpgsql set search_path = '' as $$
begin
  new.rev := old.rev + 1;
  new.updated_at := now();
  return new;
end $$;
revoke execute on function public.bump_save() from public, anon, authenticated;
create trigger bump_save before update on public.saves for each row execute function public.bump_save();

-- 운영자 명단. 대시보드에서만 고칠 수 있다
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- 운영자가 추가한 캐릭터. 누구나 읽고 운영자만 쓴다
create table public.chars (
  id text primary key check (id ~ '^c[a-z0-9]{5,20}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 60000),
  updated_at timestamptz not null default now()
);

alter table public.saves enable row level security;
alter table public.admins enable row level security;
alter table public.chars enable row level security;

revoke all on public.saves, public.admins, public.chars from anon, authenticated;
grant select on public.saves to authenticated;
grant insert (user_id, data, writer), update (data, writer) on public.saves to authenticated;
grant select on public.admins to authenticated;
grant select on public.chars to anon, authenticated;
grant insert, update, delete on public.chars to authenticated;

create policy "own save: read" on public.saves for select to authenticated using (user_id = (select auth.uid()));
create policy "own save: create" on public.saves for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own save: update" on public.saves for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "admins: see own row" on public.admins for select to authenticated using (user_id = (select auth.uid()));

create policy "chars: anyone reads" on public.chars for select to anon, authenticated using (true);
create policy "chars: admin adds" on public.chars for insert to authenticated with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "chars: admin edits" on public.chars for update to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()))) with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "chars: admin deletes" on public.chars for delete to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
