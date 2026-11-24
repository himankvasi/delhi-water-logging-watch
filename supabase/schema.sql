-- Delhi Water-logging Watch: Supabase schema
-- Run this once in the Supabase SQL editor.

create table if not exists public.authority_contacts (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by text,
  department_name text not null,
  zone text not null check (zone in ('All', 'North', 'South', 'East', 'West', 'Central', 'North East', 'North West', 'South West', 'South East', 'Shahdara', 'New Delhi', 'Cantonment')),
  contact_person text,
  designation text,
  phone_primary text not null,
  phone_secondary text,
  email text,
  office_address text,
  working_hours text default '9:00 AM - 6:00 PM',
  emergency_available boolean default false,
  responsibility_area text
);

alter table public.authority_contacts enable row level security;

create policy "public read" on public.authority_contacts for select to anon, authenticated using (true);
create policy "admins insert" on public.authority_contacts for insert to authenticated with check (true);
create policy "admins update" on public.authority_contacts for update to authenticated using (true) with check (true);
create policy "admins delete" on public.authority_contacts for delete to authenticated using (true);

create table if not exists public.citizen_reports (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by text,
  reporter_name text not null,
  reporter_phone text not null,
  reporter_email text,
  location_name text not null,
  ward text,
  zone text not null check (zone in ('North', 'South', 'East', 'West', 'Central', 'North East', 'North West', 'South West', 'South East', 'Shahdara', 'New Delhi', 'Cantonment')),
  latitude double precision,
  longitude double precision,
  severity text default 'Moderate' not null check (severity in ('Low', 'Moderate', 'High', 'Critical')),
  water_depth_cm double precision,
  description text,
  photo_urls text[],
  status text default 'Pending' check (status in ('Pending', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected')),
  priority text default 'Medium' check (priority in ('Low', 'Medium', 'High', 'Urgent')),
  assigned_authority text,
  resolution_notes text,
  resolved_date date
);

alter table public.citizen_reports enable row level security;

-- Anyone can submit a report; only signed-in admins can read or change reports
-- (they hold reporters' names and phone numbers).
create policy "public can submit reports" on public.citizen_reports for insert to anon, authenticated with check (true);
create policy "admins read reports" on public.citizen_reports for select to authenticated using (true);
create policy "admins update reports" on public.citizen_reports for update to authenticated using (true) with check (true);
create policy "admins delete reports" on public.citizen_reports for delete to authenticated using (true);

create table if not exists public.rainfall_data (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by text,
  zone text not null check (zone in ('North', 'South', 'East', 'West', 'Central', 'North East', 'North West', 'South West', 'South East', 'Shahdara', 'New Delhi', 'Cantonment')),
  date date not null,
  rainfall_mm double precision not null,
  month text check (month in ('January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December')),
  year double precision,
  water_logging_reported boolean default false
);

alter table public.rainfall_data enable row level security;

create policy "public read" on public.rainfall_data for select to anon, authenticated using (true);
create policy "admins insert" on public.rainfall_data for insert to authenticated with check (true);
create policy "admins update" on public.rainfall_data for update to authenticated using (true) with check (true);
create policy "admins delete" on public.rainfall_data for delete to authenticated using (true);

create table if not exists public.ward_preparedness (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by text,
  ward_name text not null,
  zone text not null check (zone in ('North', 'South', 'East', 'West', 'Central', 'North East', 'North West', 'South West', 'South East', 'Shahdara', 'New Delhi', 'Cantonment')),
  preparedness_score double precision not null,
  drainage_cleaned boolean default false,
  pumps_operational double precision,
  pumps_total double precision,
  desilting_completed boolean default false,
  emergency_teams_assigned double precision,
  last_inspection_date date,
  risk_level text default 'Medium' check (risk_level in ('Low', 'Medium', 'High', 'Very High'))
);

alter table public.ward_preparedness enable row level security;

create policy "public read" on public.ward_preparedness for select to anon, authenticated using (true);
create policy "admins insert" on public.ward_preparedness for insert to authenticated with check (true);
create policy "admins update" on public.ward_preparedness for update to authenticated using (true) with check (true);
create policy "admins delete" on public.ward_preparedness for delete to authenticated using (true);

create table if not exists public.water_logging_hotspots (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by text,
  location_name text not null,
  ward text not null,
  zone text not null check (zone in ('North', 'South', 'East', 'West', 'Central', 'North East', 'North West', 'South West', 'South East', 'Shahdara', 'New Delhi', 'Cantonment')),
  latitude double precision not null,
  longitude double precision not null,
  severity text default 'Moderate' not null check (severity in ('Low', 'Moderate', 'High', 'Critical')),
  avg_water_depth_cm double precision,
  drainage_capacity text check (drainage_capacity in ('Adequate', 'Insufficient', 'Poor', 'Critical')),
  incidents_last_year double precision,
  affected_population double precision,
  road_type text check (road_type in ('Highway', 'Main Road', 'Internal Road', 'Market Area', 'Residential')),
  last_incident_date date,
  remediation_status text default 'Pending' check (remediation_status in ('Pending', 'In Progress', 'Completed', 'Scheduled')),
  notes text
);

alter table public.water_logging_hotspots enable row level security;

create policy "public read" on public.water_logging_hotspots for select to anon, authenticated using (true);
create policy "admins insert" on public.water_logging_hotspots for insert to authenticated with check (true);
create policy "admins update" on public.water_logging_hotspots for update to authenticated using (true) with check (true);
create policy "admins delete" on public.water_logging_hotspots for delete to authenticated using (true);

-- Public bucket for photos attached to citizen reports (images only, max 5 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', true, 5242880, array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do nothing;
create policy "public can upload report photos" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'report-photos');
