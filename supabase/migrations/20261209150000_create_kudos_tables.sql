create extension if not exists pgcrypto;

create table public.departments (
  id smallint generated always as identity primary key,
  code text not null unique
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  email text not null unique check (email = lower(email)),
  full_name text not null check (length(trim(full_name)) > 0),
  department_id smallint references public.departments (id),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.hashtags (
  id smallint generated always as identity primary key,
  label text not null unique,
  sort_order smallint not null
);

create table public.kudos (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  content text not null check (length(trim(content)) > 0),
  is_anonymous boolean not null default false,
  anonymous_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);
create index kudos_created_at_idx on public.kudos (created_at desc, id desc);
create index kudos_receiver_idx on public.kudos (receiver_id);
create index kudos_sender_idx on public.kudos (sender_id);

create table public.kudo_hashtags (
  kudo_id uuid not null references public.kudos (id) on delete cascade,
  hashtag_id smallint not null references public.hashtags (id),
  position smallint not null default 0,
  primary key (kudo_id, hashtag_id)
);
create index kudo_hashtags_hashtag_idx on public.kudo_hashtags (hashtag_id);

create table public.kudo_images (
  id uuid primary key default gen_random_uuid(),
  kudo_id uuid not null references public.kudos (id) on delete cascade,
  url text not null,
  position smallint not null default 0
);
create index kudo_images_kudo_idx on public.kudo_images (kudo_id);

create table public.kudo_hearts (
  kudo_id uuid not null references public.kudos (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  weight smallint not null check (weight in (1, 2)),
  created_at timestamptz not null default now(),
  primary key (kudo_id, profile_id)
);
create index kudo_hearts_profile_idx on public.kudo_hearts (profile_id);

create table public.special_days (
  day date primary key
);

create table public.secret_boxes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  opened_at timestamptz,
  badge text,
  created_at timestamptz not null default now()
);
create index secret_boxes_owner_idx on public.secret_boxes (owner_id);

create table public.gift_awards (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  description text not null,
  awarded_at timestamptz not null default now()
);
create index gift_awards_awarded_at_idx on public.gift_awards (awarded_at desc);

create function public.enforce_kudo_child_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_count integer;
begin
  perform 1 from public.kudos where id = new.kudo_id for update;
  if tg_table_name = 'kudo_hashtags' then
    select count(*) into v_count from public.kudo_hashtags where kudo_id = new.kudo_id;
  else
    select count(*) into v_count from public.kudo_images where kudo_id = new.kudo_id;
  end if;
  if v_count >= 5 then
    raise exception 'a kudo has at most 5 %', tg_table_name using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger kudo_hashtags_limit before insert or update of kudo_id on public.kudo_hashtags
  for each row execute function public.enforce_kudo_child_limit();
create trigger kudo_images_limit before insert or update of kudo_id on public.kudo_images
  for each row execute function public.enforce_kudo_child_limit();

create function public.link_profile_to_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or new.email_confirmed_at is null then
    return new;
  end if;
  insert into public.profiles (user_id, email, full_name)
  values (
    new.id,
    lower(new.email),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1))
  )
  on conflict (email) do update
    set user_id = excluded.user_id
    where public.profiles.user_id is null;
  return new;
end;
$$;

create trigger on_auth_user_created_link_profile
  after insert on auth.users
  for each row execute function public.link_profile_to_new_user();

create trigger on_auth_user_confirmed_link_profile
  after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.link_profile_to_new_user();

insert into public.profiles (user_id, email, full_name)
select u.id, lower(u.email), coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(u.email, '@', 1))
from auth.users u
where u.email is not null and u.email_confirmed_at is not null
on conflict (email) do update set user_id = excluded.user_id where public.profiles.user_id is null;
