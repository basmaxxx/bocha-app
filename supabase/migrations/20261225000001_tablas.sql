-- Bocha: tablas de la primera versión.
-- Acá va la forma de los datos. Quién puede tocar qué está en la migración siguiente.

-- ───────────── Personas ─────────────

create table public.perfiles (
  -- Mismo id que la cuenta de Google. Si se borra la cuenta, se borra el perfil.
  id uuid primary key references auth.users (id) on delete cascade,
  usuario text not null unique
    check (usuario ~ '^[a-z0-9](?:[a-z0-9]|[._](?=[a-z0-9])){2,19}$')
    check (usuario not in ('admin', 'administrador', 'bocha', 'moderador', 'moderacion', 'soporte', 'ayuda', 'eliminado')),
  -- Color del avatar mientras no haya foto.
  gusto text not null default 'sambayon'
    check (gusto in ('sambayon', 'dulce-de-leche', 'pistacho', 'limon', 'crema-del-cielo', 'frutilla')),
  bio text not null default '' check (char_length(bio) <= 160),
  confirmo_16 boolean not null check (confirmo_16),
  creado_en timestamptz not null default now()
);

create table public.amistades (
  solicitante_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  destinatario_id uuid not null references public.perfiles (id) on delete cascade,
  aceptada boolean not null default false,
  creada_en timestamptz not null default now(),
  primary key (solicitante_id, destinatario_id),
  check (solicitante_id <> destinatario_id)
);
-- La amistad es una arista no dirigida: ana-beto y beto-ana son la misma.
create unique index amistades_par_unico on public.amistades
  (least(solicitante_id, destinatario_id), greatest(solicitante_id, destinatario_id));
create index amistades_destinatario on public.amistades (destinatario_id);

create table public.bloqueos (
  bloqueador_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  bloqueado_id uuid not null references public.perfiles (id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (bloqueador_id, bloqueado_id),
  check (bloqueador_id <> bloqueado_id)
);
create index bloqueos_bloqueado on public.bloqueos (bloqueado_id);

-- ───────────── Heladerías ─────────────

create table public.heladerias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (nombre = btrim(nombre) and char_length(nombre) between 2 and 40),
  direccion text not null check (direccion = btrim(direccion) and char_length(direccion) between 3 and 120),
  barrio text not null check (barrio = btrim(barrio) and char_length(barrio) between 2 and 40),
  -- Rectángulo que contiene a CABA. El polígono exacto llega con el mapa.
  lat double precision not null check (lat between -34.71 and -34.52),
  lng double precision not null check (lng between -58.54 and -58.33),
  creada_por uuid default auth.uid() references public.perfiles (id) on delete set null,
  verificada_en timestamptz,
  creada_en timestamptz not null default now()
);
create index heladerias_creada_por on public.heladerias (creada_por);

create table public.confirmaciones (
  heladeria_id uuid not null references public.heladerias (id) on delete cascade,
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  creada_en timestamptz not null default now(),
  primary key (heladeria_id, usuario_id)
);
create index confirmaciones_usuario on public.confirmaciones (usuario_id);

create table public.sabores (
  id smallint generated always as identity primary key,
  nombre text not null unique,
  color text not null check (color ~ '^#[0-9A-F]{6}$')
);

insert into public.sabores (nombre, color) values
  ('Dulce de leche', '#C98645'), ('Dulce de leche granizado', '#C07A3E'),
  ('Chocolate', '#6B3A24'), ('Chocolate amargo', '#4A2618'), ('Chocolate blanco', '#F4E6C6'),
  ('Vainilla', '#F6E3A1'), ('Granizado', '#EFE6D8'), ('Crema americana', '#FFF6E6'),
  ('Tramontana', '#E9CFA0'), ('Sambayón', '#F2B632'), ('Crema del cielo', '#7CC5EA'),
  ('Frutilla', '#F2536B'), ('Frutilla a la crema', '#FF8FA6'), ('Limón', '#FFE45C'),
  ('Pistacho', '#A9C65C'), ('Menta granizada', '#9ADBC0'), ('Banana split', '#F7D774'),
  ('Mascarpone', '#F3DCC3'), ('Maracuyá', '#F5A623'), ('Frutos rojos', '#A32A4B'),
  ('Café', '#8A5A3C'), ('Coco', '#FAF7F0'), ('Ananá', '#FFD84A'), ('Durazno', '#FFB27A');

-- ───────────── Reseñas e interacción ─────────────

create table public.resenas (
  id uuid primary key default gen_random_uuid(),
  -- Si la persona borra su cuenta queda en null: "usuario eliminado".
  autor_id uuid default auth.uid() references public.perfiles (id) on delete set null,
  heladeria_id uuid not null references public.heladerias (id) on delete cascade,
  puntaje numeric(2, 1) not null check (puntaje between 0.5 and 5 and puntaje * 2 = trunc(puntaje * 2)),
  texto text not null default '' check (char_length(texto) <= 1000),
  creada_en timestamptz not null default now(),
  editada_en timestamptz,
  -- Una por persona y heladería. Los null no chocan entre sí, así que las anónimas conviven.
  unique (autor_id, heladeria_id)
);
create index resenas_heladeria on public.resenas (heladeria_id, creada_en desc);
create index resenas_autor on public.resenas (autor_id, creada_en desc);
create index resenas_recientes on public.resenas (creada_en desc);

create table public.resena_sabores (
  resena_id uuid not null references public.resenas (id) on delete cascade,
  sabor_id smallint not null references public.sabores (id),
  primary key (resena_id, sabor_id)
);
create index resena_sabores_sabor on public.resena_sabores (sabor_id);

create table public.likes (
  resena_id uuid not null references public.resenas (id) on delete cascade,
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (resena_id, usuario_id)
);
create index likes_usuario on public.likes (usuario_id);

create table public.comentarios (
  id uuid primary key default gen_random_uuid(),
  resena_id uuid not null references public.resenas (id) on delete cascade,
  autor_id uuid default auth.uid() references public.perfiles (id) on delete set null,
  texto text not null check (char_length(btrim(texto)) between 1 and 500),
  creado_en timestamptz not null default now()
);
create index comentarios_resena on public.comentarios (resena_id, creado_en);
create index comentarios_autor on public.comentarios (autor_id);

-- ───────────── Listas personales ─────────────

create table public.quiero_ir (
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  heladeria_id uuid not null references public.heladerias (id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (usuario_id, heladeria_id)
);
create index quiero_ir_heladeria on public.quiero_ir (heladeria_id);

create table public.favoritas (
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  posicion smallint not null check (posicion between 1 and 4),
  heladeria_id uuid not null references public.heladerias (id) on delete cascade,
  primary key (usuario_id, posicion),
  unique (usuario_id, heladeria_id)
);
create index favoritas_heladeria on public.favoritas (heladeria_id);

-- ───────────── Reglas automáticas ─────────────
-- Las funciones viven en un esquema que la API no publica.

create schema privado;

create function privado.marcar_edicion() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.editada_en := now();
  return new;
end $$;

create trigger resenas_edicion before update of puntaje, texto on public.resenas
for each row execute function privado.marcar_edicion();

-- Con tres confirmaciones, la heladería queda verificada.
create function privado.verificar_heladeria() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Traba la fila: si dos personas confirman a la vez, la segunda espera
  -- y cuenta también a la primera. Sin esto, ambas podrían contar solo dos.
  perform 1 from public.heladerias where id = new.heladeria_id for update;

  if (select count(*) from public.confirmaciones where heladeria_id = new.heladeria_id) >= 3 then
    update public.heladerias set verificada_en = now()
    where id = new.heladeria_id and verificada_en is null;
  end if;
  return null;
end $$;

create trigger confirmaciones_verificar after insert on public.confirmaciones
for each row execute function privado.verificar_heladeria();

-- Bloquear a alguien también termina la amistad.
create function privado.cortar_amistad() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.amistades
  where (solicitante_id = new.bloqueador_id and destinatario_id = new.bloqueado_id)
     or (solicitante_id = new.bloqueado_id and destinatario_id = new.bloqueador_id);
  return null;
end $$;

create trigger bloqueos_cortar_amistad after insert on public.bloqueos
for each row execute function privado.cortar_amistad();
