create function public.current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from public.profiles where user_id = auth.uid();
$$;

create view public.profile_kudo_stats as
select
  p.id as profile_id,
  (select count(*) from public.kudos k where k.receiver_id = p.id)::int as received_count,
  (select count(distinct case when k.is_anonymous then k.id else k.sender_id end) from public.kudos k
    where k.receiver_id = p.id)::int as distinct_sender_count,
  (select coalesce(sum(h.weight), 0) from public.kudo_hearts h join public.kudos k on k.id = h.kudo_id
    where k.receiver_id = p.id)::int as hearts_received
from public.profiles p
where auth.uid() is not null;

create view public.kudo_feed with (security_barrier = true) as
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
  exists (select 1 from public.kudo_hearts h where h.kudo_id = k.id and h.profile_id = v.id) as liked_by_me
from public.kudos k
cross join viewer v
join public.profiles s on s.id = k.sender_id
join public.profiles r on r.id = k.receiver_id
left join public.departments sd on sd.id = s.department_id
left join public.departments rd on rd.id = r.department_id
join public.profile_kudo_stats ss on ss.profile_id = k.sender_id
join public.profile_kudo_stats rs on rs.profile_id = k.receiver_id
where auth.uid() is not null;

create view public.spotlight_recipients as
select r.id as profile_id, r.full_name, count(k.id)::int as kudo_count, max(k.created_at) as last_received_at,
  (array_agg(k.id order by k.created_at desc, k.id desc))[1] as latest_kudo_id
from public.kudos k
join public.profiles r on r.id = k.receiver_id
where auth.uid() is not null
group by r.id, r.full_name;

create view public.recent_gift_awards as
select g.id, g.profile_id, p.full_name, p.avatar_url, g.description, g.awarded_at
from public.gift_awards g
join public.profiles p on p.id = g.profile_id
where auth.uid() is not null;

create function public.my_kudo_summary()
returns table (
  received_count integer,
  sent_count integer,
  hearts_received integer,
  opened_box_count integer,
  unopened_box_count integer,
  is_special_day boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select public.current_profile_id() as id)
  select
    (select count(*) from public.kudos k where k.receiver_id = me.id)::int,
    (select count(*) from public.kudos k where k.sender_id = me.id)::int,
    (select coalesce(sum(h.weight), 0) from public.kudo_hearts h join public.kudos k on k.id = h.kudo_id
      where k.receiver_id = me.id)::int,
    (select count(*) from public.secret_boxes b where b.owner_id = me.id and b.opened_at is not null)::int,
    (select count(*) from public.secret_boxes b where b.owner_id = me.id and b.opened_at is null)::int,
    exists (select 1 from public.special_days d where d.day = (now() at time zone 'Asia/Ho_Chi_Minh')::date)
  from me
  where me.id is not null;
$$;

create function public.toggle_heart(p_kudo_id uuid)
returns table (liked boolean, heart_count integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile uuid := public.current_profile_id();
  v_sender uuid;
  v_weight smallint;
begin
  if v_profile is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  select k.sender_id into v_sender from public.kudos k where k.id = p_kudo_id;
  if not found then
    raise exception 'kudo not found' using errcode = 'P0002';
  end if;
  if v_sender = v_profile then
    raise exception 'cannot heart own kudo' using errcode = '42501';
  end if;

  delete from public.kudo_hearts h where h.kudo_id = p_kudo_id and h.profile_id = v_profile;
  if found then
    liked := false;
  else
    v_weight := case when exists (
      select 1 from public.special_days d where d.day = (now() at time zone 'Asia/Ho_Chi_Minh')::date
    ) then 2 else 1 end;
    insert into public.kudo_hearts (kudo_id, profile_id, weight)
    values (p_kudo_id, v_profile, v_weight)
    on conflict (kudo_id, profile_id) do nothing;
    liked := true;
  end if;

  select count(*)::int into heart_count from public.kudo_hearts h where h.kudo_id = p_kudo_id;
  return next;
end;
$$;

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.hashtags enable row level security;
alter table public.kudos enable row level security;
alter table public.kudo_hashtags enable row level security;
alter table public.kudo_images enable row level security;
alter table public.kudo_hearts enable row level security;
alter table public.special_days enable row level security;
alter table public.secret_boxes enable row level security;
alter table public.gift_awards enable row level security;

revoke all on public.departments, public.profiles, public.hashtags, public.kudos, public.kudo_hashtags,
  public.kudo_images, public.kudo_hearts, public.special_days, public.secret_boxes, public.gift_awards,
  public.profile_kudo_stats, public.kudo_feed, public.spotlight_recipients, public.recent_gift_awards
  from anon, authenticated;

grant select on public.departments, public.hashtags, public.special_days to authenticated;
grant select (id, full_name, department_id, avatar_url) on public.profiles to authenticated;
grant select on public.secret_boxes to authenticated;
grant select on public.profile_kudo_stats, public.kudo_feed, public.spotlight_recipients, public.recent_gift_awards
  to authenticated;

create policy "authenticated read departments" on public.departments for select to authenticated using (true);
create policy "authenticated read hashtags" on public.hashtags for select to authenticated using (true);
create policy "authenticated read special days" on public.special_days for select to authenticated using (true);
create policy "authenticated read profiles" on public.profiles for select to authenticated using (true);
create policy "owner reads own secret boxes" on public.secret_boxes for select to authenticated
  using (owner_id = public.current_profile_id());

revoke execute on function public.current_profile_id(), public.my_kudo_summary(), public.toggle_heart(uuid),
  public.enforce_kudo_child_limit(), public.link_profile_to_new_user()
  from public, anon;
grant execute on function public.current_profile_id(), public.my_kudo_summary(), public.toggle_heart(uuid)
  to authenticated;

grant select, insert, update, delete on public.departments, public.profiles, public.hashtags, public.kudos,
  public.kudo_hashtags, public.kudo_images, public.kudo_hearts, public.special_days, public.secret_boxes,
  public.gift_awards to service_role;
grant select on public.profile_kudo_stats, public.kudo_feed, public.spotlight_recipients, public.recent_gift_awards
  to service_role;
grant usage on all sequences in schema public to service_role;
