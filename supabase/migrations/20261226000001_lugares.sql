-- Barrios, ubicación geográfica y búsqueda de heladerías parecidas.

create extension if not exists postgis with schema extensions;
create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

create table public.barrios (
  nombre text primary key,
  limite extensions.geometry(MultiPolygon, 4326) not null
);
create index barrios_limite on public.barrios using gist (limite);
alter table public.barrios enable row level security;
revoke all on public.barrios from anon, authenticated;
-- Sin permisos para nadie: solo la usan las funciones de abajo.

-- ───────────── Heladerías ─────────────

alter table public.heladerias
  -- De dónde vino, si se importó: "node/123". Evita importarla dos veces.
  add column osm_id text unique,
  -- La calcula la base a partir de lat y lng, así nunca se contradicen.
  add column ubicacion extensions.geography(Point, 4326) not null
    generated always as (extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography) stored,
  alter column direccion drop not null,
  -- Siempre lo pisa el trigger de abajo; el valor inicial es para no tener que mandarlo.
  alter column barrio set default '',
  -- Quien carga una a mano sí tiene que escribir la dirección.
  add constraint direccion_salvo_importadas check (direccion is not null or osm_id is not null);
create index heladerias_ubicacion on public.heladerias using gist (ubicacion);

-- El barrio sale del mapa, no de lo que escriba la persona.
create function privado.barrio_de(lat double precision, lng double precision) returns text
language sql stable security definer set search_path = '' as $$
  select nombre from public.barrios
  where extensions.st_covers(limite, extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326))
  order by nombre limit 1
$$;

create function privado.ubicar_heladeria() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.barrio := privado.barrio_de(new.lat, new.lng);
  if new.barrio is null then
    raise exception 'fuera de CABA' using errcode = 'BC001';
  end if;
  return new;
end $$;
create trigger heladerias_ubicar before insert or update of lat, lng, barrio on public.heladerias
for each row execute function privado.ubicar_heladeria();

revoke all on function privado.barrio_de(double precision, double precision), privado.ubicar_heladeria() from public;
revoke insert (barrio) on public.heladerias from authenticated;

-- ───────────── Duplicadas ─────────────

-- "Heladería Cadore" y "CADORE helados" quedan las dos en "cadore".
create function privado.nombre_comparable(nombre text) returns text
language sql stable set search_path = '' as $$
  with limpio as (
    select btrim(regexp_replace(lower(extensions.unaccent(nombre)), '[^a-z0-9]+', ' ', 'g')) as n
  ), corto as (
    select n, btrim(regexp_replace(regexp_replace(n, '\m(heladerias?|helados?|gelateria|gelato|la|el|los|las)\M', '', 'g'), ' +', ' ', 'g')) as c
    from limpio
  )
  select case when c = '' then n else c end from corto
$$;
revoke all on function privado.nombre_comparable(text) from public;
grant execute on function privado.nombre_comparable(text) to authenticated;

-- Corre con los permisos de quien la llama: respeta las reglas de "heladerias".
create function public.heladerias_parecidas(nombre text, lat double precision, lng double precision)
returns table (id uuid, nombre_existente text, direccion text, barrio text, metros integer)
language sql stable set search_path = '' as $$
  select h.id, h.nombre, h.direccion, h.barrio,
    extensions.st_distance(h.ubicacion, p.punto)::integer
  from public.heladerias h,
    (select extensions.st_setsrid(extensions.st_makepoint($3, $2), 4326)::extensions.geography as punto) p
  where extensions.st_dwithin(h.ubicacion, p.punto, 100)
    and extensions.similarity(privado.nombre_comparable(h.nombre), privado.nombre_comparable($1)) >= 0.4
  order by 5 limit 5
$$;
revoke all on function public.heladerias_parecidas(text, double precision, double precision) from public, anon;
grant execute on function public.heladerias_parecidas(text, double precision, double precision) to authenticated;
