-- NassPass: Supabase / PostgreSQL schema
-- Mirrors the client data model in lib/seed.js and the rules in lib/domain.js.
-- Apply with: supabase db push   (or paste into the Supabase SQL editor)

create type user_role    as enum ('staff', 'security', 'admin');
create type user_status  as enum ('active', 'suspended');
create type visit_status as enum ('expected', 'checked_in', 'checked_out', 'cancelled');

create table security_posts (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,
  name       text not null,
  location   text,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create table offices (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  chamber    text not null,
  principal  text,
  location   text,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- One row per auth.users account
create table profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null,
  title       text,
  email       text not null unique,
  phone       text,
  service_no  text unique,
  role        user_role not null,
  office_id   uuid references offices (id),
  post_id     uuid references security_posts (id),
  status      user_status not null default 'active',
  created_at  timestamptz not null default now(),
  constraint staff_has_office   check (role <> 'staff'    or office_id is not null),
  constraint officer_has_post   check (role <> 'security' or post_id   is not null)
);

create table visits (
  id              uuid primary key default gen_random_uuid(),
  ref             text not null unique,
  full_name       text not null,
  phone           text not null,
  organisation    text,
  office_id       uuid not null references offices (id),
  host_name       text not null,
  purpose         text not null,
  notes           text,
  visit_date      date not null,
  expected_time   time not null,
  post_id         uuid references security_posts (id),          -- null = any entrance
  status          visit_status not null default 'expected',
  registered_by   uuid not null references profiles (id),
  registered_at   timestamptz not null default now(),
  -- verification & pass (set together by admit_visitor)
  id_type         text,
  id_last4        text,
  verified_by     uuid references profiles (id),
  pass_number     text unique,                                   -- unique pass identifier
  admitted_post   uuid references security_posts (id),
  check_in_at     timestamptz,
  check_out_at    timestamptz,
  checked_out_by  uuid references profiles (id),
  cancelled_at    timestamptz,
  cancelled_by    uuid references profiles (id),
  cancel_reason   text,
  updated_at      timestamptz not null default now(),
  constraint admitted_has_pass   check (status not in ('checked_in','checked_out') or (pass_number is not null and check_in_at is not null)),
  constraint out_has_time        check (status <> 'checked_out' or check_out_at is not null),
  constraint no_self_admission   check (verified_by is null or verified_by <> registered_by)
);
create index visits_date_post_idx on visits (visit_date, post_id);
create index visits_office_idx    on visits (office_id, visit_date desc);

-- Append-only audit trail
create table audit_log (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  actor_id   uuid not null references profiles (id),
  action     text not null,
  visit_id   uuid references visits (id),
  post_id    uuid references security_posts (id),
  subject    text,
  details    text
);
revoke update, delete on audit_log from authenticated, anon;

create table settings (
  id    boolean primary key default true check (id),  -- single row
  value jsonb not null
);

-- ── Helpers ───────────────────────────────────────────────────────────────
create or replace function me() returns profiles language sql stable security definer as $$
  select * from profiles where id = auth.uid() and status = 'active'
$$;

-- ── Row-level security ────────────────────────────────────────────────────
alter table visits    enable row level security;
alter table audit_log enable row level security;
alter table profiles  enable row level security;

create policy "staff see own office" on visits for select
  using ((me()).role = 'staff' and office_id = (me()).office_id);
create policy "security see own post" on visits for select
  using ((me()).role = 'security' and (post_id is null or post_id = (me()).post_id or admitted_post = (me()).post_id));
create policy "admin sees all" on visits for select
  using ((me()).role = 'admin');

create policy "staff register for own office" on visits for insert
  with check ((me()).role = 'staff' and office_id = (me()).office_id and registered_by = auth.uid() and status = 'expected');

-- Admission and check-out go through these functions only (no direct UPDATE grant for security).
create or replace function admit_visitor(p_visit uuid, p_id_type text, p_id_last4 text)
returns visits language plpgsql security definer as $$
declare v visits; officer profiles := me(); pass text;
begin
  if officer.role <> 'security' then raise exception 'Only security personnel can approve entry'; end if;
  select * into v from visits where id = p_visit for update;
  if v.status <> 'expected'            then raise exception 'Visitor is not awaiting admission'; end if;
  if v.visit_date <> current_date      then raise exception 'Visitor is not registered for today'; end if;
  if v.post_id is not null and v.post_id <> officer.post_id then raise exception 'Visitor assigned to another post'; end if;
  if v.registered_by = officer.id      then raise exception 'Cannot admit a visitor you registered'; end if;
  loop
    pass := 'NASS-' || to_char(now(), 'YYMMDD') || '-' || lpad((floor(random()*9000)+1000)::int::text, 4, '0');
    exit when not exists (select 1 from visits where pass_number = pass);
  end loop;
  update visits set status = 'checked_in', id_type = p_id_type, id_last4 = p_id_last4, verified_by = officer.id,
    pass_number = pass, admitted_post = officer.post_id, check_in_at = now(), updated_at = now()
  where id = p_visit returning * into v;
  insert into audit_log (actor_id, action, visit_id, post_id, subject, details) values
    (officer.id, 'visit.verified', v.id, officer.post_id, v.full_name, 'Identity verified (' || p_id_type || ')'),
    (officer.id, 'visit.admitted', v.id, officer.post_id, v.full_name, 'Entry approved'),
    (officer.id, 'pass.issued',    v.id, officer.post_id, v.full_name, 'Pass ' || pass || ' issued');
  return v;
end $$;

create or replace function check_out_visitor(p_visit uuid)
returns visits language plpgsql security definer as $$
declare v visits; officer profiles := me();
begin
  if officer.role <> 'security' then raise exception 'Only security personnel can record exits'; end if;
  update visits set status = 'checked_out', check_out_at = now(), checked_out_by = officer.id, updated_at = now()
  where id = p_visit and status = 'checked_in' returning * into v;
  if v.id is null then raise exception 'Visitor is not currently checked in'; end if;
  insert into audit_log (actor_id, action, visit_id, post_id, subject, details)
  values (officer.id, 'visit.checked_out', v.id, officer.post_id, v.full_name, 'Exit recorded, pass ' || v.pass_number || ' returned');
  return v;
end $$;
