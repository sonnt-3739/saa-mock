create extension if not exists unaccent with schema extensions;

alter table public.kudos add column content_json jsonb;
alter table public.kudos add constraint kudos_title_length check (char_length(title) <= 100);
alter table public.kudos add constraint kudos_content_length check (char_length(content) <= 1000);
alter table public.kudos add constraint kudos_anonymous_name_length check (
  anonymous_name is null or char_length(trim(anonymous_name)) between 1 and 50
);
alter table public.kudos add constraint kudos_content_json_is_doc check (
  content_json is null or (jsonb_typeof(content_json) = 'object' and content_json ->> 'type' = 'doc')
);

create unique index hashtags_label_lower_key on public.hashtags (lower(label));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kudo-images', 'kudo-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "authenticated read kudo images" on storage.objects for select to authenticated
  using (bucket_id = 'kudo-images');
create policy "owner uploads kudo images" on storage.objects for insert to authenticated
  with check (bucket_id = 'kudo-images' and (storage.foldername(name))[1] = auth.uid()::text);
create function public.search_sunners(p_query text, p_limit integer default 10)
returns table (id uuid, full_name text, avatar_url text, department text)
language sql
stable
security definer
set search_path = ''
as $$
  with q as (
    select replace(replace(replace(extensions.unaccent(lower(trim(coalesce(p_query, '')))), '\', '\\'), '%', '\%'), '_', '\_') as needle
  )
  select p.id, p.full_name, p.avatar_url, d.code
  from public.profiles p
  cross join q
  left join public.departments d on d.id = p.department_id
  where auth.uid() is not null
    and q.needle <> ''
    and char_length(q.needle) <= 100
    and p.id is distinct from public.current_profile_id()
    and extensions.unaccent(lower(p.full_name)) like '%' || q.needle || '%'
  order by p.full_name
  limit least(greatest(coalesce(p_limit, 10), 1), 20);
$$;

create function public.create_kudo(
  p_receiver_id uuid,
  p_title text,
  p_content text,
  p_content_json jsonb,
  p_hashtag_labels text[],
  p_image_paths text[],
  p_is_anonymous boolean,
  p_anonymous_name text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sender uuid := public.current_profile_id();
  v_kudo uuid;
  v_label text;
  v_labels text[] := '{}';
  v_hashtag smallint;
  v_path text;
  v_pos smallint := 0;
begin
  if v_sender is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if p_receiver_id is null or not exists (select 1 from public.profiles where id = p_receiver_id) then
    raise exception 'receiver not found' using errcode = '22023';
  end if;
  if p_receiver_id = v_sender then
    raise exception 'cannot send a kudo to yourself' using errcode = '22023';
  end if;

  foreach v_label in array coalesce(p_hashtag_labels, '{}') loop
    v_label := regexp_replace(trim(regexp_replace(coalesce(v_label, ''), '^#+', '')), '\s+', ' ', 'g');
    if char_length(v_label) < 2 or char_length(v_label) > 30 or v_label !~ '^[[:alnum:]_ -]+$' then
      raise exception 'invalid hashtag' using errcode = '22023';
    end if;
    if not lower(v_label) = any (select lower(x) from unnest(v_labels) x) then
      v_labels := v_labels || v_label;
    end if;
  end loop;
  if cardinality(v_labels) not between 1 and 5 then
    raise exception 'a kudo needs 1 to 5 hashtags' using errcode = '22023';
  end if;
  if coalesce(p_is_anonymous, false) and coalesce(trim(p_anonymous_name), '') = '' then
    raise exception 'anonymous kudos need a nickname' using errcode = '22023';
  end if;
  if cardinality(coalesce(p_image_paths, '{}')) > 5 then
    raise exception 'a kudo has at most 5 images' using errcode = '22023';
  end if;

  insert into public.kudos (sender_id, receiver_id, title, content, content_json, is_anonymous, anonymous_name)
  values (
    v_sender,
    p_receiver_id,
    trim(p_title),
    trim(p_content),
    p_content_json,
    coalesce(p_is_anonymous, false),
    case when coalesce(p_is_anonymous, false) then trim(p_anonymous_name) end
  )
  returning id into v_kudo;

  foreach v_label in array v_labels loop
    select h.id into v_hashtag from public.hashtags h where lower(h.label) = lower(v_label);
    if v_hashtag is null then
      insert into public.hashtags (label, sort_order)
      values (v_label, coalesce((select max(sort_order) from public.hashtags), 0) + 1)
      on conflict ((lower(label))) do nothing
      returning id into v_hashtag;
      if v_hashtag is null then
        select h.id into v_hashtag from public.hashtags h where lower(h.label) = lower(v_label);
      end if;
    end if;
    insert into public.kudo_hashtags (kudo_id, hashtag_id, position) values (v_kudo, v_hashtag, v_pos);
    v_pos := v_pos + 1;
    v_hashtag := null;
  end loop;

  v_pos := 0;
  foreach v_path in array coalesce(p_image_paths, '{}') loop
    if v_path is null
      or split_part(v_path, '/', 1) <> auth.uid()::text
      or not exists (select 1 from storage.objects o where o.bucket_id = 'kudo-images' and o.name = v_path)
      or exists (select 1 from public.kudo_images i where i.url = v_path) then
      raise exception 'invalid image' using errcode = '22023';
    end if;
    insert into public.kudo_images (kudo_id, url, position) values (v_kudo, v_path, v_pos);
    v_pos := v_pos + 1;
  end loop;

  return v_kudo;
end;
$$;

create or replace view public.kudo_feed with (security_barrier = true) as
with viewer as (select public.current_profile_id() as id)
select
  k.id,
  k.title,
  k.content,
  k.created_at,
  k.is_anonymous,
  coalesce(k.sender_id = v.id, false) as is_sent_by_me,
  case when k.is_anonymous and k.sender_id is distinct from v.id then null else k.sender_id end as sender_id,
  case when k.is_anonymous and k.sender_id is distinct from v.id then k.anonymous_name else s.full_name end as sender_name,
  case when k.is_anonymous and k.sender_id is distinct from v.id then null else s.avatar_url end as sender_avatar_url,
  case when k.is_anonymous and k.sender_id is distinct from v.id then null else sd.code end as sender_department,
  case when k.is_anonymous and k.sender_id is distinct from v.id then null else ss.received_count end as sender_received_count,
  case when k.is_anonymous and k.sender_id is distinct from v.id then null else ss.distinct_sender_count end as sender_distinct_sender_count,
  k.receiver_id,
  r.full_name as receiver_name,
  r.avatar_url as receiver_avatar_url,
  rd.code as receiver_department,
  r.department_id as receiver_department_id,
  rs.received_count as receiver_received_count,
  rs.distinct_sender_count as receiver_distinct_sender_count,
  coalesce((select jsonb_agg(jsonb_build_object('id', h.id, 'label', h.label) order by kh.position, h.sort_order)
    from public.kudo_hashtags kh join public.hashtags h on h.id = kh.hashtag_id where kh.kudo_id = k.id), '[]'::jsonb) as hashtags,
  coalesce((select array_agg(kh.hashtag_id) from public.kudo_hashtags kh where kh.kudo_id = k.id), '{}'::smallint[]) as hashtag_ids,
  coalesce((select array_agg(i.url order by i.position) from public.kudo_images i where i.kudo_id = k.id), '{}'::text[]) as images,
  (select count(*) from public.kudo_hearts h where h.kudo_id = k.id)::int as heart_count,
  exists (select 1 from public.kudo_hearts h where h.kudo_id = k.id and h.profile_id = v.id) as liked_by_me,
  k.content_json
from public.kudos k
cross join viewer v
join public.profiles s on s.id = k.sender_id
join public.profiles r on r.id = k.receiver_id
left join public.departments sd on sd.id = s.department_id
left join public.departments rd on rd.id = r.department_id
join public.profile_kudo_stats ss on ss.profile_id = k.sender_id
join public.profile_kudo_stats rs on rs.profile_id = k.receiver_id
where auth.uid() is not null;

revoke execute on function public.search_sunners(text, integer),
  public.create_kudo(uuid, text, text, jsonb, text[], text[], boolean, text)
  from public, anon;
grant execute on function public.search_sunners(text, integer),
  public.create_kudo(uuid, text, text, jsonb, text[], text[], boolean, text)
  to authenticated;
