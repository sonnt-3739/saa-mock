drop function public.toggle_heart(uuid);

create function public.set_heart(p_kudo_id uuid, p_liked boolean)
returns table (liked boolean, heart_count integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile uuid := public.current_profile_id();
  v_sender uuid;
begin
  if v_profile is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if p_liked is null then
    raise exception 'desired heart state is required' using errcode = '22004';
  end if;
  select k.sender_id into v_sender from public.kudos k where k.id = p_kudo_id;
  if not found then
    raise exception 'kudo not found' using errcode = 'P0002';
  end if;
  if v_sender = v_profile then
    raise exception 'cannot heart own kudo' using errcode = '42501';
  end if;

  if p_liked then
    insert into public.kudo_hearts (kudo_id, profile_id, weight)
    values (
      p_kudo_id,
      v_profile,
      case when exists (
        select 1 from public.special_days d where d.day = (now() at time zone 'Asia/Ho_Chi_Minh')::date
      ) then 2 else 1 end
    )
    on conflict (kudo_id, profile_id) do nothing;
  else
    delete from public.kudo_hearts h where h.kudo_id = p_kudo_id and h.profile_id = v_profile;
  end if;

  liked := p_liked;
  select count(*)::int into heart_count from public.kudo_hearts h where h.kudo_id = p_kudo_id;
  return next;
end;
$$;

revoke execute on function public.set_heart(uuid, boolean) from public, anon;
grant execute on function public.set_heart(uuid, boolean) to authenticated;
