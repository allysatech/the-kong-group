-- THE KONG GROUP — Corporate Careers & Recruitment Schema
-- Run in Supabase SQL Editor or via Supabase CLI migrations

create extension if not exists pgcrypto;

create table if not exists public.vacancies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  brand text not null,
  outlet_location text not null,
  employment_type text not null check (employment_type in ('Full-time', 'Part-time', 'Internship')),
  description text not null,
  requirements text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vacancies_status_idx on public.vacancies (status, created_at desc);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid references public.vacancies(id) on delete set null,
  full_name text not null,
  phone text not null,
  email text not null,
  position text not null,
  resume_filename text not null,
  resume_mime text not null,
  resume_size integer not null check (resume_size > 0 and resume_size <= 5242880),
  resume_storage_path text not null,
  message text not null default '',
  privacy_accepted boolean not null check (privacy_accepted = true),
  status text not null default 'New' check (status in ('New', 'Shortlisted', 'Interview', 'Hired', 'Rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists applications_created_idx on public.applications (created_at desc);
create unique index if not exists applications_unique_active_idx
  on public.applications (
    lower(email),
    lower(position),
    coalesce(vacancy_id, '00000000-0000-0000-0000-000000000000'::uuid)
  );

alter table public.vacancies enable row level security;
alter table public.applications enable row level security;

-- Public can ONLY read published vacancies; all writes and application reads require service_role / authenticated admin
drop policy if exists "Public read published vacancies" on public.vacancies;
create policy "Public read published vacancies"
  on public.vacancies
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Public submit applications" on public.applications;
create policy "Public submit applications"
  on public.applications
  for insert
  to anon, authenticated
  with check (privacy_accepted = true);

-- Private storage bucket for submitted resumes
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;
