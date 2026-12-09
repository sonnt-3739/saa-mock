insert into public.departments (code)
select unnest(array[
  'CTO', 'SPD', 'FCOV', 'CEVC1', 'CEVC2', 'STVC - R&D', 'CEVC2 - CySS', 'FCOV - LRM', 'CEVC2 - System',
  'OPDC - HRF', 'CEVC1 - DSV - UI/UX 1', 'CEVC1 - DSV', 'CEVEC', 'OPDC - HRD - C&C', 'STVC', 'FCOV - F&A',
  'CEVC1 - DSV - UI/UX 2', 'CEVC1 - AIE', 'OPDC - HRF - C&B', 'FCOV - GA', 'FCOV - ISO', 'STVC - EE',
  'GEU - HUST', 'CEVEC - SAPD', 'OPDC - HRF - OD', 'CEVEC - GSD', 'GEU - TM', 'STVC - R&D - DTR',
  'STVC - R&D - DPS', 'CEVC3', 'STVC - R&D - AIR', 'CEVC4', 'PAO', 'GEU', 'GEU - DUT', 'OPDC - HRD - L&D',
  'OPDC - HRD - TI', 'OPDC - HRF - TA', 'GEU - UET', 'STVC - R&D - SDX', 'OPDC - HRD - HRBP', 'PAO - PEC',
  'IAV', 'STVC - Infra', 'CPV - CGP', 'GEU - UIT', 'OPDC - HRD', 'BDV', 'CPV', 'PAO - PAO'
]);

insert into public.hashtags (label, sort_order)
select label, ord::smallint
from unnest(array[
  'Toàn diện', 'Giỏi chuyên môn', 'Hiệu suất cao', 'Truyền cảm hứng', 'Cống hiến', 'Aim High', 'Be Agile',
  'Wasshoi', 'Hướng mục tiêu', 'Hướng khách hàng', 'Chuẩn quy trình', 'Giải pháp sáng tạo', 'Quản lý xuất sắc'
]) with ordinality as t(label, ord);

create temporary table seed_sunners (ord int primary key, email text, full_name text, department text, avatar text);
insert into seed_sunners values
  (1, 'nhat.huynh@saa-mock.test', 'Huỳnh Dương Xuân Nhật', 'CEVC1', '/sun-kudos/avatar-sender.png'),
  (2, 'xuan.huynh@saa-mock.test', 'Huỳnh Dương Xuân', 'CEVC1', '/sun-kudos/avatar-receiver.png'),
  (3, 'chuc.nguyen@saa-mock.test', 'Nguyễn Bá Chức', 'CEVC2', '/sun-kudos/avatar-gift.png'),
  (4, 'hiep.do@saa-mock.test', 'Đỗ Hoàng Hiệp', 'CEVC3', '/sun-kudos/avatar-sender.png'),
  (5, 'quy.nguyen@saa-mock.test', 'Nguyễn Văn Quy', 'STVC', '/sun-kudos/avatar-receiver.png'),
  (6, 'an.duong@saa-mock.test', 'Dương Thúy An', 'OPDC - HRF', '/sun-kudos/avatar-gift.png'),
  (7, 'thuy.mai@saa-mock.test', 'Mai Phương Thúy', 'CEVC4', '/sun-kudos/avatar-sender.png'),
  (8, 'linh.nguyen@saa-mock.test', 'Nguyễn Hoàng Linh', 'CEVC2', '/sun-kudos/avatar-receiver.png'),
  (9, 'trang.le@saa-mock.test', 'Lê Kiều Trang', 'FCOV', '/sun-kudos/avatar-gift.png'),
  (10, 'e2e-user@saa-mock.test', 'E2E Sunner', 'CEVC1', '/sun-kudos/avatar-receiver.png');

insert into public.profiles (email, full_name, department_id, avatar_url)
select s.email, s.full_name, d.id, s.avatar
from seed_sunners s join public.departments d on d.code = s.department
order by s.ord
on conflict (email) do update
  set full_name = excluded.full_name, department_id = excluded.department_id, avatar_url = excluded.avatar_url;

create temporary table seed_kudos as
select
  i,
  gen_random_uuid() as id,
  ((i * 3) % 10) + 1 as sender_ord,
  case when ((i * 7 + 1) % 10) + 1 = ((i * 3) % 10) + 1 then ((i * 7 + 2) % 10) + 1 else ((i * 7 + 1) % 10) + 1 end
    as receiver_ord,
  timestamptz '2025-10-30 10:00:00+07' + (i * interval '7 hours 13 minutes') as created_at
from generate_series(1, 48) as i;

insert into public.kudos (id, sender_id, receiver_id, title, content, is_anonymous, created_at, updated_at)
select
  k.id, s.id, r.id, 'IDOL GIỚI TRẺ',
  'Cảm ơn người em bình thường nhưng phi thường :D Cảm ơn sự chăm chỉ, cần mẫn của em đã tạo động lực rất nhiều cho team, để luôn nhắc mình luôn phải nỗ lực hơn nữa trong công việc. <3 và cuộc sống. Chúc em luôn giữ được ngọn lửa nhiệt huyết này và tiếp tục lan tỏa năng lượng tích cực đến mọi người xung quanh.',
  k.i % 9 = 0, k.created_at, k.created_at
from seed_kudos k
join seed_sunners ss on ss.ord = k.sender_ord join public.profiles s on s.email = ss.email
join seed_sunners rs on rs.ord = k.receiver_ord join public.profiles r on r.email = rs.email;

insert into public.kudo_hashtags (kudo_id, hashtag_id, position)
select k.id, h.id, n::smallint
from seed_kudos k
cross join generate_series(0, 4) as n
join public.hashtags h on h.sort_order = ((k.i + n * 3) % 13) + 1
where n < 2 + (k.i % 4);

insert into public.kudo_images (kudo_id, url, position)
select k.id, '/sun-kudos/kudo-photo.png', n::smallint
from seed_kudos k
cross join generate_series(0, 4) as n
where n < k.i % 6;

insert into public.kudo_hearts (kudo_id, profile_id, weight, created_at)
select k.id, p.id, 1, k.created_at + interval '1 hour'
from seed_kudos k
join seed_sunners ss on ss.ord <> k.sender_ord and ss.ord <> 10
join public.profiles p on p.email = ss.email
where (k.i + ss.ord) % 4 <> 0 or k.i % 5 = 0;

insert into public.gift_awards (profile_id, description, awarded_at)
select p.id, 'Nhận được 1 áo phông SAA', timestamptz '2025-11-20 09:00:00+07' + (s.ord * interval '1 hour')
from seed_sunners s join public.profiles p on p.email = s.email
where s.ord <= 9;

insert into public.secret_boxes (owner_id, opened_at, badge)
select p.id, case when n <= 2 then timestamptz '2025-11-25 10:00:00+07' end, case when n <= 2 then 'Stay Gold' end
from public.profiles p cross join generate_series(1, 5) as n
where p.email = 'e2e-user@saa-mock.test';

drop table seed_kudos;
drop table seed_sunners;
