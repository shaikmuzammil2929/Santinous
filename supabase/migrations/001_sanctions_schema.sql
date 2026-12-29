-- ============================================================================
-- SANCTIONS PROJECT — Production Supabase Schema, RLS & Storage Migration
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'employer', 'employee', 'customer')),
  name text not null,
  email text unique not null,
  phone text,
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  work_mode text default 'Work From Office',
  created_at timestamptz not null default now()
);

-- 2. Employees
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  emp_code text unique not null,
  name text not null,
  email text unique not null,
  phone text not null,
  designation text not null,
  department text default 'Operations',
  role_title text not null,
  work_mode text not null default 'Work From Office',
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  created_at timestamptz not null default now()
);

-- 3. Customers
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  customer_code text unique not null,
  name text not null,
  company text,
  email text unique not null,
  phone text not null,
  address text,
  details text,
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  created_at timestamptz not null default now()
);

-- 4. Projects
create table if not exists public.projects (
  id text primary key,
  title text not null,
  address text not null,
  description text,
  scope text,
  project_type text default 'Residential',
  value numeric(14,2) default 0,
  status text not null default 'Pending' check (status in ('Pending', 'Ongoing', 'On Hold', 'Completed')),
  approval_stage_index int not null default 0,
  progress int not null default 0,
  start_date date,
  expected_completion date,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (title, address)
);

-- 5. Project Assignments & Customers
create table if not exists public.project_assignments (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  unique (project_id, employee_id)
);

create table if not exists public.project_customers (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  linked_at timestamptz not null default now(),
  unique (project_id, customer_id)
);

-- 6. Documents & Drawings + Versions
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('document', 'drawing')),
  category text not null,
  drawing_number text,
  revision text default 'Rev 1',
  file_type text,
  file_size bigint default 0,
  storage_path text not null,
  description text,
  version text not null default 'v1.0',
  uploaded_by uuid references public.profiles(id) on delete set null,
  uploaded_by_name text not null,
  customer_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  version text not null,
  storage_path text not null,
  file_size bigint default 0,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 7. Task Submissions & Reviews (Tasks Approval)
create table if not exists public.task_submissions (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  submitter_id uuid references public.profiles(id) on delete set null,
  submitted_by_name text not null,
  submitter_role text not null,
  submission_type text not null default 'Document',
  title text not null,
  description text not null,
  attached_paths jsonb not null default '[]'::jsonb,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected', 'Modification Requested')),
  reviewer_id uuid references public.profiles(id) on delete set null,
  reviewer_name text,
  reviewed_at timestamptz,
  feedback text,
  created_at timestamptz not null default now()
);

create table if not exists public.task_reviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.task_submissions(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete set null,
  reviewer_name text not null,
  decision text not null,
  comment text,
  created_at timestamptz not null default now()
);

-- 8. Site Visits
create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  submitted_by text not null,
  visit_date date not null default current_date,
  visit_time text,
  notes text not null,
  photo_path text,
  file_path text,
  created_at timestamptz not null default now()
);

-- 9. Communications / Queries
create table if not exists public.communications (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_name text not null,
  sender_role text not null,
  subject text not null,
  message text not null,
  attachment_path text,
  status text not null default 'Open' check (status in ('Open', 'Resolved')),
  created_at timestamptz not null default now()
);

-- 10. Meetings, Attendance, Payments
create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  title text not null,
  description text,
  meeting_date date not null,
  start_time text not null,
  end_time text not null,
  mode text not null,
  location_or_link text,
  status text not null default 'Upcoming' check (status in ('Upcoming', 'Completed', 'Cancelled')),
  participant_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  attendance_date date not null default current_date,
  check_in text,
  check_out text,
  working_hours text,
  work_mode text not null,
  status text not null default 'Present',
  unique (employee_id, attendance_date)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  invoice_no text unique not null,
  amount numeric(14,2) not null,
  payment_method text not null,
  transaction_ref text,
  payment_date date not null default current_date,
  status text not null default 'Paid',
  created_at timestamptz not null default now()
);

-- 11. Notifications, Activity Logs & Project History
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  target_role text not null,
  target_user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  project_id text references public.projects(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  action text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.project_history (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  status text not null,
  changed_by text not null,
  note text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Helper Function & Row Level Security (RLS)
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

grant execute on function public.current_user_role() to authenticated;

alter table public.profiles enable row level security;
alter table public.employees enable row level security;
alter table public.customers enable row level security;
alter table public.projects enable row level security;
alter table public.project_assignments enable row level security;
alter table public.project_customers enable row level security;
alter table public.documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.task_submissions enable row level security;
alter table public.task_reviews enable row level security;
alter table public.site_visits enable row level security;
alter table public.communications enable row level security;
alter table public.meetings enable row level security;
alter table public.attendance enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_logs enable row level security;
alter table public.project_history enable row level security;

-- Admin / Employer full access policies
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles','employees','customers','projects','project_assignments','project_customers',
    'documents','document_versions','task_submissions','task_reviews','site_visits',
    'communications','meetings','attendance','payments','notifications','activity_logs','project_history'
  ]
  loop
    execute format('drop policy if exists "%s_admin_all" on public.%I;', tbl, tbl);
    execute format('create policy "%s_admin_all" on public.%I for all to authenticated using (public.current_user_role() in (''admin'',''employer'')) with check (public.current_user_role() in (''admin'',''employer''));', tbl, tbl);
  end loop;
end $$;

-- Self-read profile
drop policy if exists "profiles_self_read" on public.profiles;
create policy "profiles_self_read" on public.profiles for select to authenticated using (id = auth.uid());

-- Employee & Customer scoped access
drop policy if exists "projects_member_read" on public.projects;
create policy "projects_member_read" on public.projects for select to authenticated using (
  exists (
    select 1 from public.project_assignments pa
    join public.employees e on e.id = pa.employee_id
    where pa.project_id = projects.id and e.profile_id = auth.uid()
  ) or exists (
    select 1 from public.project_customers pc
    join public.customers c on c.id = pc.customer_id
    where pc.project_id = projects.id and c.profile_id = auth.uid()
  )
);

drop policy if exists "documents_member_read" on public.documents;
create policy "documents_member_read" on public.documents for select to authenticated using (
  exists (
    select 1 from public.project_assignments pa
    join public.employees e on e.id = pa.employee_id
    where pa.project_id = documents.project_id and e.profile_id = auth.uid()
  ) or (
    documents.customer_visible = true and exists (
      select 1 from public.project_customers pc
      join public.customers c on c.id = pc.customer_id
      where pc.project_id = documents.project_id and c.profile_id = auth.uid()
    )
  )
);

drop policy if exists "documents_member_insert" on public.documents;
create policy "documents_member_insert" on public.documents for insert to authenticated with check (uploaded_by = auth.uid());

drop policy if exists "submissions_member_rw" on public.task_submissions;
create policy "submissions_member_rw" on public.task_submissions for all to authenticated
using (submitter_id = auth.uid()) with check (submitter_id = auth.uid());

-- Employee & Customer read/write policies for remaining tables
drop policy if exists "employees_member_read" on public.employees;
create policy "employees_member_read" on public.employees for select to authenticated using (true);

drop policy if exists "customers_self_read" on public.customers;
create policy "customers_self_read" on public.customers for select to authenticated using (profile_id = auth.uid());

drop policy if exists "project_assignments_member_read" on public.project_assignments;
create policy "project_assignments_member_read" on public.project_assignments for select to authenticated using (
  exists (select 1 from public.employees e where e.id = project_assignments.employee_id and e.profile_id = auth.uid())
);

drop policy if exists "project_customers_member_read" on public.project_customers;
create policy "project_customers_member_read" on public.project_customers for select to authenticated using (
  exists (select 1 from public.customers c where c.id = project_customers.customer_id and c.profile_id = auth.uid())
);

drop policy if exists "attendance_employee_rw" on public.attendance;
create policy "attendance_employee_rw" on public.attendance for all to authenticated using (
  exists (select 1 from public.employees e where e.id = attendance.employee_id and e.profile_id = auth.uid())
) with check (
  exists (select 1 from public.employees e where e.id = attendance.employee_id and e.profile_id = auth.uid())
);

drop policy if exists "meetings_member_read" on public.meetings;
create policy "meetings_member_read" on public.meetings for select to authenticated using (
  exists (select 1 from public.customers c where c.id = meetings.customer_id and c.profile_id = auth.uid())
  or exists (select 1 from public.project_assignments pa join public.employees e on e.id = pa.employee_id where pa.project_id = meetings.project_id and e.profile_id = auth.uid())
);

drop policy if exists "payments_customer_read" on public.payments;
create policy "payments_customer_read" on public.payments for select to authenticated using (
  exists (select 1 from public.customers c where c.id = payments.customer_id and c.profile_id = auth.uid())
);

drop policy if exists "communications_member_rw" on public.communications;
create policy "communications_member_rw" on public.communications for all to authenticated using (
  sender_id = auth.uid()
  or exists (select 1 from public.project_assignments pa join public.employees e on e.id = pa.employee_id where pa.project_id = communications.project_id and e.profile_id = auth.uid())
  or exists (select 1 from public.project_customers pc join public.customers c on c.id = pc.customer_id where pc.project_id = communications.project_id and c.profile_id = auth.uid())
) with check (sender_id = auth.uid());

drop policy if exists "site_visits_member_rw" on public.site_visits;
create policy "site_visits_member_rw" on public.site_visits for all to authenticated using (
  exists (select 1 from public.project_assignments pa join public.employees e on e.id = pa.employee_id where pa.project_id = site_visits.project_id and e.profile_id = auth.uid())
  or exists (select 1 from public.project_customers pc join public.customers c on c.id = pc.customer_id where pc.project_id = site_visits.project_id and c.profile_id = auth.uid())
) with check (
  exists (select 1 from public.project_assignments pa join public.employees e on e.id = pa.employee_id where pa.project_id = site_visits.project_id and e.profile_id = auth.uid())
);

drop policy if exists "notifications_member_rw" on public.notifications;
create policy "notifications_member_rw" on public.notifications for all to authenticated using (
  target_user_id = auth.uid() or target_role = public.current_user_role()
) with check (true);

drop policy if exists "project_history_member_read" on public.project_history;
create policy "project_history_member_read" on public.project_history for select to authenticated using (
  exists (select 1 from public.project_assignments pa join public.employees e on e.id = pa.employee_id where pa.project_id = project_history.project_id and e.profile_id = auth.uid())
  or exists (select 1 from public.project_customers pc join public.customers c on c.id = pc.customer_id where pc.project_id = project_history.project_id and c.profile_id = auth.uid())
);

drop policy if exists "activity_logs_member_rw" on public.activity_logs;
create policy "activity_logs_member_rw" on public.activity_logs for all to authenticated using (actor_id = auth.uid()) with check (actor_id = auth.uid());

-- Private Storage Bucket
insert into storage.buckets (id, name, public)
values ('sanctions-files', 'sanctions-files', false)
on conflict (id) do nothing;

drop policy if exists "sanctions_storage_auth_read" on storage.objects;
create policy "sanctions_storage_auth_read" on storage.objects for select to authenticated using (bucket_id = 'sanctions-files');

drop policy if exists "sanctions_storage_auth_insert" on storage.objects;
create policy "sanctions_storage_auth_insert" on storage.objects for insert to authenticated with check (bucket_id = 'sanctions-files');
