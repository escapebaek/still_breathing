-- 저장과 삭제를 POST로도 할 수 있게 한다. PATCH, DELETE 요청을 막는 네트워크와 보안 프로그램이 있다
create function public.put_save(d jsonb, r bigint, w text) returns bigint language sql security invoker set search_path = '' as $$
  update public.saves set data = d, writer = w where user_id = (select auth.uid()) and rev = r returning rev;
$$;
create function public.del_char(c text) returns text language sql security invoker set search_path = '' as $$
  delete from public.chars where id = c returning id;
$$;

-- 운영자가 보낸 골드. 받는 쪽은 저장에 마지막으로 받은 번호를 적어 두므로 두 번 받지 않는다
create table public.gifts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  gold integer not null check (gold between 1 and 1000000),
  key uuid not null unique,               -- 같은 요청이 두 번 와도 한 번만 넣는다
  created_at timestamptz not null default now()
);
create index gifts_user on public.gifts (user_id, id);
alter table public.gifts enable row level security;
revoke all on public.gifts from anon, authenticated;
grant select on public.gifts to authenticated;
create policy "gifts: see own" on public.gifts for select to authenticated using (user_id = (select auth.uid()));

-- 이메일로 유저를 찾아야 하므로 높은 권한으로 돌고, 대신 운영자인지 먼저 확인한다. who가 비어 있으면 자기 자신에게 보낸다
create function public.send_gift(amount integer, k uuid, who text default null) returns text language plpgsql security definer set search_path = '' as $$
declare t uuid;
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'not admin' using errcode = '42501'; end if;
  if who is null then t := auth.uid(); else select u.id into t from auth.users u where lower(u.email) = lower(trim(who)) limit 1; end if;
  if t is null then return 'no_user'; end if;
  insert into public.gifts (user_id, gold, key) values (t, amount, k) on conflict (key) do nothing;
  return 'ok';
end $$;

revoke execute on function public.put_save(jsonb, bigint, text), public.del_char(text), public.send_gift(integer, uuid, text) from public, anon;
grant execute on function public.put_save(jsonb, bigint, text), public.del_char(text), public.send_gift(integer, uuid, text) to authenticated;
