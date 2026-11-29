-- =========================================================
-- UniPool initial schema
-- =========================================================

create extension if not exists pgcrypto;

-- -------- profiles --------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  phone_number text,
  university_name text,
  created_at timestamptz not null default now()
);

-- -------- rides --------
create table if not exists public.rides (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.profiles(id) on delete cascade,
  from_location text not null check (length(trim(from_location)) > 0),
  to_location text not null check (length(trim(to_location)) > 0),
  departure_date date not null,
  departure_time time not null,
  total_seats int not null check (total_seats >= 1),
  available_seats int not null check (available_seats >= 0),
  price_per_seat numeric(10,2) check (price_per_seat is null or price_per_seat >= 0),
  notes text,
  status text not null default 'active' check (status in ('active','cancelled','completed')),
  created_at timestamptz not null default now(),
  constraint rides_locations_differ
    check (lower(trim(from_location)) <> lower(trim(to_location))),
  constraint rides_seats_within_total
    check (available_seats <= total_seats)
);

-- -------- ride_requests --------
create table if not exists public.ride_requests (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id) on delete cascade,
  passenger_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','rejected','cancelled')),
  created_at timestamptz not null default now(),
  unique (ride_id, passenger_id)
);

create index if not exists rides_driver_idx on public.rides(driver_id);
create index if not exists rides_active_idx on public.rides(status, departure_date);
create index if not exists requests_ride_idx on public.ride_requests(ride_id);
create index if not exists requests_passenger_idx on public.ride_requests(passenger_id);

-- =========================================================
-- Auto-create profile on signup
-- =========================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- =========================================================
-- RLS
-- =========================================================
alter table public.profiles enable row level security;
alter table public.rides enable row level security;
alter table public.ride_requests enable row level security;

-- profiles: authenticated can read (only used for display names);
-- users can insert/update their own row.
create policy "profiles_read_auth" on public.profiles
  for select to authenticated using (true);
create policy "profiles_insert_self" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_self" on public.profiles
  for update to authenticated using (auth.uid() = id);

-- rides: everyone can read; only drivers can write their own
create policy "rides_read_all" on public.rides
  for select using (true);
create policy "rides_insert_own" on public.rides
  for insert to authenticated with check (auth.uid() = driver_id);
create policy "rides_update_own" on public.rides
  for update to authenticated using (auth.uid() = driver_id);
create policy "rides_delete_own" on public.rides
  for delete to authenticated using (auth.uid() = driver_id);

-- ride_requests
create policy "requests_read_relevant" on public.ride_requests
  for select to authenticated using (
    auth.uid() = passenger_id
    or auth.uid() in (select driver_id from public.rides r where r.id = ride_id)
  );
create policy "requests_insert_own" on public.ride_requests
  for insert to authenticated with check (auth.uid() = passenger_id);
create policy "requests_update_relevant" on public.ride_requests
  for update to authenticated using (
    auth.uid() = passenger_id
    or auth.uid() in (select driver_id from public.rides r where r.id = ride_id)
  );

-- =========================================================
-- Atomic accept: driver-only, seat decrement, no overbooking
-- =========================================================
create or replace function public.accept_ride_request(request_id uuid)
returns table(success boolean, message text)
language plpgsql
security definer set search_path = public
as $$
declare
  v_ride_id uuid;
  v_status text;
  v_driver_id uuid;
  v_available int;
  v_updated int;
  v_uid uuid := auth.uid();
begin
  select ride_id, status into v_ride_id, v_status
  from public.ride_requests where id = request_id for update;

  if v_ride_id is null then
    return query select false, 'Request not found'; return;
  end if;
  if v_status <> 'pending' then
    return query select false, 'Request is not pending'; return;
  end if;

  select driver_id, available_seats into v_driver_id, v_available
  from public.rides where id = v_ride_id for update;

  if v_driver_id <> v_uid then
    return query select false, 'Not authorized'; return;
  end if;
  if v_available < 1 then
    return query select false, 'No seats available'; return;
  end if;

  update public.rides
     set available_seats = available_seats - 1
   where id = v_ride_id and available_seats >= 1;
  get diagnostics v_updated = row_count;
  if v_updated = 0 then
    return query select false, 'Could not reserve seat'; return;
  end if;

  update public.ride_requests set status = 'accepted' where id = request_id;
  return query select true, 'Request accepted';
end;
$$;

revoke all on function public.accept_ride_request(uuid) from public;
grant execute on function public.accept_ride_request(uuid) to authenticated;

-- =========================================================
-- Atomic reject
-- =========================================================
create or replace function public.reject_ride_request(request_id uuid)
returns table(success boolean, message text)
language plpgsql
security definer set search_path = public
as $$
declare
  v_ride_id uuid;
  v_status text;
  v_driver_id uuid;
  v_uid uuid := auth.uid();
begin
  select ride_id, status into v_ride_id, v_status
  from public.ride_requests where id = request_id for update;

  if v_ride_id is null then
    return query select false, 'Request not found'; return;
  end if;
  if v_status <> 'pending' then
    return query select false, 'Request is not pending'; return;
  end if;

  select driver_id into v_driver_id from public.rides where id = v_ride_id;
  if v_driver_id <> v_uid then
    return query select false, 'Not authorized'; return;
  end if;

  update public.ride_requests set status = 'rejected' where id = request_id;
  return query select true, 'Request rejected';
end;
$$;

revoke all on function public.reject_ride_request(uuid) from public;
grant execute on function public.reject_ride_request(uuid) to authenticated;

-- =========================================================
-- Atomic passenger cancel (restores seat if accepted)
-- =========================================================
create or replace function public.cancel_ride_request(request_id uuid)
returns table(success boolean, message text)
language plpgsql
security definer set search_path = public
as $$
declare
  v_ride_id uuid;
  v_status text;
  v_passenger_id uuid;
  v_ride_status text;
  v_dep_date date;
  v_dep_time time;
  v_uid uuid := auth.uid();
begin
  select ride_id, status, passenger_id into v_ride_id, v_status, v_passenger_id
  from public.ride_requests where id = request_id for update;

  if v_ride_id is null then
    return query select false, 'Request not found'; return;
  end if;
  if v_passenger_id <> v_uid then
    return query select false, 'Not authorized'; return;
  end if;
  if v_status not in ('pending','accepted') then
    return query select false, 'Cannot cancel this request'; return;
  end if;

  update public.ride_requests set status = 'cancelled' where id = request_id;

  if v_status = 'accepted' then
    select status, departure_date, departure_time
      into v_ride_status, v_dep_date, v_dep_time
      from public.rides where id = v_ride_id for update;

    if v_ride_status = 'active'
       and (v_dep_date + v_dep_time)::timestamp > now() then
      update public.rides
         set available_seats = least(available_seats + 1, total_seats)
       where id = v_ride_id;
    end if;
  end if;

  return query select true, 'Request cancelled';
end;
$$;

revoke all on function public.cancel_ride_request(uuid) from public;
grant execute on function public.cancel_ride_request(uuid) to authenticated;

-- =========================================================
-- Atomic request creation: prevent self, dup, full, past, cancelled
-- =========================================================
create or replace function public.request_seat(p_ride_id uuid)
returns table(success boolean, message text, request_id uuid)
language plpgsql
security definer set search_path = public
as $$
declare
  v_driver uuid;
  v_available int;
  v_status text;
  v_dep_date date;
  v_dep_time time;
  v_uid uuid := auth.uid();
  v_new_id uuid;
begin
  if v_uid is null then
    return query select false, 'Not authenticated', null::uuid; return;
  end if;

  select driver_id, available_seats, status, departure_date, departure_time
    into v_driver, v_available, v_status, v_dep_date, v_dep_time
    from public.rides where id = p_ride_id for update;

  if v_driver is null then
    return query select false, 'Ride not found', null::uuid; return;
  end if;
  if v_driver = v_uid then
    return query select false, 'You cannot request your own ride', null::uuid; return;
  end if;
  if v_status <> 'active' then
    return query select false, 'Ride is not active', null::uuid; return;
  end if;
  if (v_dep_date + v_dep_time)::timestamp <= now() then
    return query select false, 'Ride is in the past', null::uuid; return;
  end if;
  if v_available < 1 then
    return query select false, 'No seats available', null::uuid; return;
  end if;
  if exists (
    select 1 from public.ride_requests
    where ride_id = p_ride_id and passenger_id = v_uid
      and status in ('pending','accepted')
  ) then
    return query select false, 'You already requested this ride', null::uuid; return;
  end if;

  insert into public.ride_requests(ride_id, passenger_id, status)
  values (p_ride_id, v_uid, 'pending')
  returning id into v_new_id;

  return query select true, 'Request sent', v_new_id;
end;
$$;

revoke all on function public.request_seat(uuid) from public;
grant execute on function public.request_seat(uuid) to authenticated;