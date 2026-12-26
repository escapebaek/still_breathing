-- 모션 시트와 스킬 효과까지 담을 수 있게 캐릭터 한 명의 크기 제한을 늘린다
alter table public.chars drop constraint chars_data_check;
alter table public.chars add constraint chars_data_check check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 450000);
