-- ============================================================================
-- SANCTIONS PROJECT — Incremental ERP Migration (Expenses & Performance Indexes)
-- Safe to run on existing database: preserves all existing tables & data.
-- ============================================================================

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete set null,
  submitted_by_id uuid references public.profiles(id) on delete set null,
  submitted_by_name text not null,
  title text not null,
  category text not null default 'Site Expense',
  amount numeric(14,2) not null check (amount > 0),
  description text,
  receipt_path text,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  reviewed_by text,
  reviewed_at timestamptz,
  feedback text,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on table public.expenses to authenticated, service_role;
alter table public.expenses enable row level security;

drop policy if exists "expenses_admin_all" on public.expenses;
create policy "expenses_admin_all" on public.expenses for all to authenticated
  using (public.current_user_role() in ('admin', 'employer'))
  with check (public.current_user_role() in ('admin', 'employer'));

drop policy if exists "expenses_employee_rw" on public.expenses;
create policy "expenses_employee_rw" on public.expenses for all to authenticated
  using (submitted_by_id = auth.uid())
  with check (submitted_by_id = auth.uid());

-- Helpful indexes for fast filtering and joins
create index if not exists idx_projects_status on public.projects(status);
create index if not exists idx_documents_project on public.documents(project_id);
create index if not exists idx_submissions_project on public.task_submissions(project_id);
create index if not exists idx_expenses_project on public.expenses(project_id);
create index if not exists idx_expenses_employee on public.expenses(submitted_by_id);
create index if not exists idx_meetings_date on public.meetings(meeting_date);
create index if not exists idx_payments_project on public.payments(project_id);
