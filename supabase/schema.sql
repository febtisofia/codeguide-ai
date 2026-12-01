-- =====================================================================
-- CodeGuide AI — Skema Database Supabase
-- Jalankan di: Supabase Dashboard -> SQL Editor -> New query -> Run
-- =====================================================================

-- 1) Tabel PROFILES: menyimpan peran (role) tiap user
create type public.user_role as enum ('student', 'teacher');

create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now()
);

-- 2) Tabel DEBUG_EVENTS: setiap kali siswa menekan "Run / Cek Error"
--    dan ada error terdeteksi, satu baris dicatat di sini.
create table if not exists public.debug_events (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  material_id  text not null,
  error_count  int  not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists debug_events_user_idx on public.debug_events(user_id);
create index if not exists debug_events_created_idx on public.debug_events(created_at desc);

-- =====================================================================
-- TRIGGER: otomatis buat profil saat user baru mendaftar
-- Role & nama diambil dari metadata yang dikirim saat signUp.
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'student')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.profiles     enable row level security;
alter table public.debug_events enable row level security;

-- Helper: cek apakah user yang login adalah guru
create or replace function public.is_teacher()
returns boolean
language sql
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'teacher'
  );
$$;

-- --- Policies: PROFILES ---
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "teacher reads all profiles" on public.profiles;
create policy "teacher reads all profiles"
  on public.profiles for select
  using (public.is_teacher());

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- --- Policies: DEBUG_EVENTS ---
drop policy if exists "student inserts own events" on public.debug_events;
create policy "student inserts own events"
  on public.debug_events for insert
  with check (auth.uid() = user_id);

drop policy if exists "student reads own events" on public.debug_events;
create policy "student reads own events"
  on public.debug_events for select
  using (auth.uid() = user_id);

drop policy if exists "teacher reads all events" on public.debug_events;
create policy "teacher reads all events"
  on public.debug_events for select
  using (public.is_teacher());

-- =====================================================================
-- VIEW: ringkasan untuk dashboard guru
-- (jumlah debug & terakhir aktif per siswa)
-- =====================================================================
create or replace view public.student_activity
with (security_invoker = true) as
select
  p.id                                   as student_id,
  p.full_name,
  count(e.id)                            as total_debugs,
  coalesce(max(e.created_at), null)      as last_active
from public.profiles p
left join public.debug_events e on e.user_id = p.id
where p.role = 'student'
group by p.id, p.full_name;
