alter table public.hashtags drop constraint hashtags_label_key;
alter table public.hashtags
  add column created_by uuid references public.profiles (id) on delete set null,
  add column created_at timestamptz not null default now();
create index hashtags_created_by_idx on public.hashtags (created_by, created_at);

alter table public.kudos add constraint kudos_content_json_size check (
  content_json is null or octet_length(content_json::text) <= 65536
);
create index kudos_sender_created_idx on public.kudos (sender_id, created_at);

create unique index kudo_images_storage_url_key on public.kudo_images (url) where url !~ '^(/|https?://)';

create function public.is_attached_kudo_image(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.kudo_images i where i.url = p_name);
$$;

create function public.can_upload_kudo_image()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and (
    select count(*) from storage.objects o
    where o.bucket_id = 'kudo-images'
      and o.owner_id = auth.uid()::text
      and not exists (select 1 from public.kudo_images i where i.url = o.name)
  ) < 20;
$$;

revoke execute on function public.is_attached_kudo_image(text), public.can_upload_kudo_image() from public, anon;
grant execute on function public.is_attached_kudo_image(text), public.can_upload_kudo_image() to authenticated;

drop policy "authenticated read kudo images" on storage.objects;
drop policy "owner uploads kudo images" on storage.objects;

create policy "read own or attached kudo images" on storage.objects for select to authenticated
  using (
    bucket_id = 'kudo-images'
    and (owner_id = (select auth.uid()::text) or public.is_attached_kudo_image(name))
  );
create policy "upload kudo images within quota" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'kudo-images'
    and owner_id = (select auth.uid()::text)
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    and public.can_upload_kudo_image()
  );
create policy "delete own unattached kudo images" on storage.objects for delete to authenticated
  using (
    bucket_id = 'kudo-images'
    and owner_id = (select auth.uid()::text)
    and not public.is_attached_kudo_image(name)
  );

create or replace function public.create_kudo(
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
  v_hashtag integer;
  v_new_labels integer := 0;
  v_path text;
  v_pos smallint := 0;
begin
  if v_sender is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if (select count(*) from public.kudos k where k.sender_id = v_sender and k.created_at > now() - interval '1 hour') >= 30 then
    raise exception 'too many kudos, try again later' using errcode = '54000';
  end if;
  if p_receiver_id is null or not exists (select 1 from public.profiles where id = p_receiver_id) then
    raise exception 'receiver not found' using errcode = '22023';
  end if;
  if p_receiver_id = v_sender then
    raise exception 'cannot send a kudo to yourself' using errcode = '22023';
  end if;
  if cardinality(coalesce(p_hashtag_labels, '{}')) > 20 then
    raise exception 'too many hashtags' using errcode = '22023';
  end if;

  foreach v_label in array coalesce(p_hashtag_labels, '{}') loop
    v_label := regexp_replace(trim(regexp_replace(trim(coalesce(v_label, '')), '^#+', '')), '\s+', ' ', 'g');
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

  select count(*) into v_new_labels
  from unnest(v_labels) l
  where not exists (select 1 from public.hashtags h where lower(h.label) = lower(l));
  if v_new_labels > 0 and v_new_labels + (
    select count(*) from public.hashtags h where h.created_by = v_sender and h.created_at > now() - interval '1 day'
  ) > 10 then
    raise exception 'too many new hashtags today' using errcode = '54000';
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
      insert into public.hashtags (label, sort_order, created_by)
      values (v_label, coalesce((select max(sort_order) from public.hashtags), 0) + 1, v_sender)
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
      or not exists (
        select 1 from storage.objects o
        where o.bucket_id = 'kudo-images' and o.name = v_path and o.owner_id = auth.uid()::text
      )
      or exists (select 1 from public.kudo_images i where i.url = v_path) then
      raise exception 'invalid image' using errcode = '22023';
    end if;
    insert into public.kudo_images (kudo_id, url, position) values (v_kudo, v_path, v_pos);
    v_pos := v_pos + 1;
  end loop;

  return v_kudo;
end;
$$;
