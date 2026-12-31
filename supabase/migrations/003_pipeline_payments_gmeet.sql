-- ============================================================================
-- SANCTIONS PROJECT — Pipeline Stages, Payment Tracking & Google Meet Migration
-- Non-destructive incremental migration: preserves all existing tables & data.
-- ============================================================================

-- 1. Extend projects with automated pipeline & financial fields
alter table public.projects
  add column if not exists advance_received numeric(14,2) not null default 0,
  add column if not exists site_visit_status text not null default 'Pending',
  add column if not exists site_visit_by text,
  add column if not exists site_visit_date timestamptz,
  add column if not exists site_visit_remarks text,
  add column if not exists docs_received_status text not null default 'Pending',
  add column if not exists docs_received_at timestamptz,
  add column if not exists design_status text not null default 'Pending',
  add column if not exists customer_approval_status text not null default 'Pending',
  add column if not exists customer_approval_at timestamptz,
  add column if not exists customer_approval_feedback text,
  add column if not exists completed_at timestamptz;

-- 2. Extend payments with payment label & remarks
alter table public.payments
  add column if not exists payment_label text not null default 'Payment',
  add column if not exists remarks text;

-- 3. Extend task_submissions with sequential submission number & customer visibility
alter table public.task_submissions
  add column if not exists submission_no int not null default 1,
  add column if not exists customer_visible boolean not null default false;

-- 4. Extend meetings with Google Calendar event ID & real Google Meet link
alter table public.meetings
  add column if not exists google_event_id text,
  add column if not exists google_meet_link text;

-- 5. Server-side Google OAuth integration storage (service_role only)
create table if not exists public.google_integrations (
  id text primary key default 'default',
  connected_email text,
  access_token text,
  refresh_token text,
  expiry_date bigint,
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on table public.google_integrations to service_role;
alter table public.google_integrations enable row level security;

drop policy if exists "google_integrations_service_only" on public.google_integrations;
create policy "google_integrations_service_only" on public.google_integrations
  for all to service_role using (true) with check (true);

-- 6. Allow assigned employees to update stage status on their assigned projects
drop policy if exists "projects_employee_update" on public.projects;
create policy "projects_employee_update" on public.projects for update to authenticated
  using (
    exists (
      select 1 from public.project_assignments pa
      join public.employees e on e.id = pa.employee_id
      where pa.project_id = projects.id and e.profile_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.project_assignments pa
      join public.employees e on e.id = pa.employee_id
      where pa.project_id = projects.id and e.profile_id = auth.uid()
    )
  );
