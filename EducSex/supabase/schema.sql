-- EDUSEX VILLA VICTORIA | Supabase / PostgreSQL
-- Ejecuta este archivo completo en Supabase > SQL Editor.
-- Después crea/activa la primera cuenta desde la web y asígnale rol admin
-- siguiendo las instrucciones del archivo CONFIGURAR_SUPABASE.md.
-- No uses service_role en el navegador.

create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('user','admin');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name',''), 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_code text not null default 'salud-sexual-basico',
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0 and score <= total_questions),
  created_at timestamptz not null default now()
);

create table if not exists public.educational_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  summary text not null,
  source_name text not null,
  source_url text not null,
  published_year integer,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.myths (
  id uuid primary key default gen_random_uuid(),
  statement text not null,
  is_myth boolean not null,
  explanation text not null,
  source_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.health_centers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  locality text,
  address text,
  phone text,
  latitude double precision,
  longitude double precision,
  services text[] not null default '{}',
  source_url text,
  verified_at date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  constraint valid_latitude check (latitude is null or latitude between -90 and 90),
  constraint valid_longitude check (longitude is null or longitude between -180 and 180)
);

create table if not exists public.app_statistics (
  id uuid primary key default gen_random_uuid(),
  metric_key text not null unique,
  metric_value jsonb not null default '{}'::jsonb,
  source_name text,
  source_url text,
  reference_period text,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.educational_resources enable row level security;
alter table public.myths enable row level security;
alter table public.health_centers enable row level security;
alter table public.app_statistics enable row level security;

-- Perfiles: cada persona ve y actualiza solo datos no sensibles propios.
drop policy if exists "profile select own or admin" on public.profiles;
create policy "profile select own or admin" on public.profiles
for select to authenticated using (id = (select auth.uid()) or public.is_admin());
drop policy if exists "profile update own safe fields" on public.profiles;
create policy "profile update own safe fields" on public.profiles
for update to authenticated using (id = (select auth.uid()) or public.is_admin())
with check (
  (id = (select auth.uid()) and role = 'user')
  or public.is_admin()
);

-- Evaluaciones: cada usuario ve/guarda solo sus resultados; admin puede consultar.
drop policy if exists "attempts select own or admin" on public.quiz_attempts;
create policy "attempts select own or admin" on public.quiz_attempts
for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "attempts insert own" on public.quiz_attempts;
create policy "attempts insert own" on public.quiz_attempts
for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "attempts admin delete" on public.quiz_attempts;
create policy "attempts admin delete" on public.quiz_attempts
for delete to authenticated using (public.is_admin());

-- Contenido institucional: lectura pública; cambios solo admin.
drop policy if exists "resources public read" on public.educational_resources;
create policy "resources public read" on public.educational_resources
for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "resources admin manage" on public.educational_resources;
create policy "resources admin manage" on public.educational_resources
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "myths public read" on public.myths;
create policy "myths public read" on public.myths
for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "myths admin manage" on public.myths;
create policy "myths admin manage" on public.myths
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "centers public read" on public.health_centers;
create policy "centers public read" on public.health_centers
for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "centers admin manage" on public.health_centers;
create policy "centers admin manage" on public.health_centers
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "stats public read" on public.app_statistics;
create policy "stats public read" on public.app_statistics
for select to anon, authenticated using (true);
drop policy if exists "stats admin manage" on public.app_statistics;
create policy "stats admin manage" on public.app_statistics
for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.educational_resources, public.myths, public.health_centers, public.app_statistics to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.quiz_attempts to authenticated;
grant insert, update, delete on public.educational_resources, public.myths, public.health_centers, public.app_statistics to authenticated;

-- Catálogo inicial de fuentes verificables. No contiene cifras municipales inventadas.
insert into public.educational_resources(title,category,summary,source_name,source_url,published_year)
values
('Estadística de nacimientos registrados','estadística','Permite consultar nacimientos por municipio de residencia habitual, edad, escolaridad y otras variables. Filtra Villa Victoria y el año de interés.','INEGI','https://www.inegi.org.mx/sistemas/olap/Proyectos/bd/continuas/natalidad/nacimientos.asp',null),
('Tasa específica de fecundidad adolescente por municipio 2023','estadística','Base municipal y metodología para la tasa específica de fecundidad adolescente. Revisa el archivo de Estado de México para identificar Villa Victoria.','CONAPO','https://www.gob.mx/conapo/documentos/tasa-especifica-de-fecundidad-adolescente-por-municipio-2023',2023),
('Información de salud','salud','Portal institucional para consultar programas y servicios de salud.','Secretaría de Salud','https://www.gob.mx/salud',null),
('Servicios IMSS-Bienestar','servicios','Portal institucional para consultar unidades y servicios disponibles.','IMSS-Bienestar','https://www.imssbienestar.gob.mx/',null),
('Salud sexual y reproductiva','salud','Información general de salud y derechos.','Organización Mundial de la Salud','https://www.who.int/es/health-topics/sexual-health',null)
on conflict do nothing;

-- El alta de administradores NO se abre a todos los usuarios.
-- No se asigna un admin por correo automáticamente: hazlo manualmente desde
-- SQL Editor usando el UUID de una cuenta que tú hayas creado y verificado:
-- update public.profiles set role = 'admin' where id = 'UUID_DE_TU_CUENTA';
