-- Registro de descargas de los recursos gratuitos de cataayala.com
-- Ejecutar una vez en Supabase → SQL Editor (proyecto eqsplqgaykmhsjqjrkhn).

create table if not exists public.resource_downloads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  first_name  text not null check (char_length(btrim(first_name)) between 1 and 80),
  last_name   text not null check (char_length(btrim(last_name)) between 1 and 80),
  email       text not null check (char_length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  resource    text not null check (resource in ('modelo-you', 'test-proposito', 'checklist-piloto-automatico')),
  consent     boolean not null check (consent),
  page_url    text check (page_url is null or char_length(page_url) <= 500)
);

create index if not exists resource_downloads_created_at_idx on public.resource_downloads (created_at desc);
create index if not exists resource_downloads_email_idx on public.resource_downloads (lower(email));

-- Seguridad: el sitio web (clave publicable) solo puede INSERTAR.
-- Nadie puede leer, modificar ni borrar registros a través de la API pública.
alter table public.resource_downloads enable row level security;

drop policy if exists "web can register downloads" on public.resource_downloads;
create policy "web can register downloads"
  on public.resource_downloads
  for insert
  to anon, authenticated
  with check (consent);

revoke all on public.resource_downloads from anon, authenticated;
grant insert (first_name, last_name, email, resource, consent, page_url)
  on public.resource_downloads to anon, authenticated;

-- Vista para consultar en el dashboard quién descargó qué (hora de Bogotá).
create or replace view public.resource_downloads_report
with (security_invoker = true) as
select
  (created_at at time zone 'America/Bogota')::timestamp(0) as fecha_bogota,
  first_name || ' ' || last_name                            as nombre,
  email                                                     as correo,
  case resource
    when 'modelo-you'                  then 'Modelo YOU'
    when 'test-proposito'              then 'Test: ¿Qué tan conectado estás con tu propósito?'
    when 'checklist-piloto-automatico' then 'Checklist: 7 señales de piloto automático'
  end                                                       as recurso
from public.resource_downloads
order by created_at desc;

revoke all on public.resource_downloads_report from anon, authenticated;
