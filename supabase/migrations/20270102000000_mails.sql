-- 우편함. 운영자가 골드, 용병, 장비를 담아 보내고 받는 유저가 직접 받는다. 받은 번호는 유저의 저장(g.mail)에 적으므로 두 번 받지 않는다
create table public.mails (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  gift jsonb not null check (jsonb_typeof(gift) = 'array'),   -- [{t:'gold',n}, {t:'hero',id,n,lv,sk}, {t:'gear',id,n}]
  note text not null default '' check (char_length(note) <= 60),
  key uuid not null unique,               -- 같은 요청이 두 번 와도 한 번만 넣는다
  created_at timestamptz not null default now()
);
create index mails_user on public.mails (user_id, id);
alter table public.mails enable row level security;
revoke all on public.mails from anon, authenticated;
grant select on public.mails to authenticated;
create policy "mails: see own" on public.mails for select to authenticated using (user_id = (select auth.uid()));

-- 이메일로 유저를 찾아야 하므로 높은 권한으로 돌고, 대신 운영자인지 먼저 확인한다. who가 비어 있으면 자기 자신에게 보낸다
create function public.send_mail(items jsonb, k uuid, memo text default '', who text default null) returns text language plpgsql security definer set search_path = '' as $$
declare t uuid; x jsonb; ok boolean;
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'not admin' using errcode = '42501'; end if;
  if jsonb_typeof(items) is distinct from 'array' then return 'bad'; end if;
  if jsonb_array_length(items) not between 1 and 10 then return 'bad'; end if;
  for x in select * from jsonb_array_elements(items) loop
    ok := case x->>'t'
      when 'gold' then x->>'n' ~ '^[1-9][0-9]{0,6}$' and (x->>'n')::int <= 1000000
      when 'hero' then x->>'id' ~ '^[a-z][a-z0-9]{2,20}$' and x->>'n' ~ '^[1-5]$' and x->>'lv' ~ '^([1-9]|[12][0-9]|30)$' and x->>'sk' ~ '^[01]$'
      when 'gear' then x->>'id' ~ '^[a-z]{3}[1-9]$' and x->>'n' ~ '^[1-5]$' end;
    if ok is not true then return 'bad'; end if;
  end loop;
  if who is null then t := auth.uid(); else select u.id into t from auth.users u where lower(u.email) = lower(trim(who)) limit 1; end if;
  if t is null then return 'no_user'; end if;
  insert into public.mails (user_id, gift, note, key) values (t, items, left(coalesce(memo, ''), 60), k) on conflict (key) do nothing;
  return 'ok';
end $$;
revoke execute on function public.send_mail(jsonb, uuid, text, text) from public, anon;
grant execute on function public.send_mail(jsonb, uuid, text, text) to authenticated;
