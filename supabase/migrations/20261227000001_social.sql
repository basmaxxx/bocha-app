-- Fotos, avisos, moderación, límites de uso y las vistas que leen las pantallas.

-- ───────────── Columnas nuevas ─────────────

alter table public.perfiles
  add column foto text unique
    check (foto ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.webp$' and split_part(foto, '/', 1) = id::text),
  add column suspendido_en timestamptz;

alter table public.resenas
  -- Ruta dentro del depósito de fotos. Solo vale una de la carpeta de quien reseña.
  add column foto text unique,
  add column oculta_en timestamptz,
  add constraint foto_propia check (
    foto is null or (autor_id is not null
      and foto ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.webp$' and split_part(foto, '/', 1) = autor_id::text));

alter table public.comentarios add column oculto_en timestamptz;
alter table public.heladerias add column oculta_en timestamptz;

grant select (foto, suspendido_en), update (foto) on public.perfiles to authenticated;
grant insert (foto), update (foto) on public.resenas to authenticated;

-- Guardar sin cambiar nada no cuenta como edición.
drop trigger resenas_edicion on public.resenas;
create trigger resenas_edicion before update of puntaje, texto, foto on public.resenas
for each row when ((old.puntaje, old.texto, old.foto) is distinct from (new.puntaje, new.texto, new.foto))
execute function privado.marcar_edicion();

-- Si se borra la cuenta, la reseña anónima pierde la foto: podría identificar a la persona.
create function privado.anonimizar_resena() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.foto := null;
  return new;
end $$;
create trigger resenas_anonimizar before update of autor_id on public.resenas
for each row when (new.autor_id is null) execute function privado.anonimizar_resena();

-- ───────────── Quién es quién ─────────────

-- Vive fuera de la API: se agrega a mano, desde la consola de la base.
create table privado.moderadores (
  usuario_id uuid primary key references public.perfiles (id) on delete cascade,
  desde timestamptz not null default now()
);
alter table privado.moderadores enable row level security;

-- Una cuenta suspendida deja de contar como perfil: no ve ni escribe nada.
create or replace function privado.tengo_perfil() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = (select auth.uid()) and suspendido_en is null)
$$;

create function privado.es_moderador() returns boolean
language sql stable security definer set search_path = '' as $$
  select privado.tengo_perfil() and exists (select 1 from privado.moderadores where usuario_id = (select auth.uid()))
$$;

-- Se suman las cuentas suspendidas, salvo para quien modera.
create or replace function privado.ocultos() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select bloqueado_id from public.bloqueos where bloqueador_id = (select auth.uid())
  union
  select bloqueador_id from public.bloqueos where bloqueado_id = (select auth.uid())
  union
  select id from public.perfiles where suspendido_en is not null and not (select privado.es_moderador())
$$;

create function privado.mis_amigos() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select case when solicitante_id = (select auth.uid()) then destinatario_id else solicitante_id end
  from public.amistades
  where aceptada and (select auth.uid()) in (solicitante_id, destinatario_id)
$$;

-- Cuántos amigos tiene alguien se muestra; quiénes son, no.
create function privado.cantidad_amigos(quien uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.amistades
  where aceptada and quien in (solicitante_id, destinatario_id)
$$;

-- ───────────── Lo oculto no se ve ─────────────

drop policy "ver" on public.resenas;
create policy "ver" on public.resenas for select to authenticated
  using ((select privado.tengo_perfil())
    and (autor_id is null or autor_id not in (select privado.ocultos()))
    and (oculta_en is null or autor_id = (select auth.uid()) or (select privado.es_moderador())));

drop policy "ver" on public.comentarios;
create policy "ver" on public.comentarios for select to authenticated
  using ((autor_id is null or autor_id not in (select privado.ocultos()))
    and (oculto_en is null or autor_id = (select auth.uid()) or (select privado.es_moderador()))
    and exists (select 1 from public.resenas r where r.id = resena_id));

drop policy "ver" on public.heladerias;
create policy "ver" on public.heladerias for select to authenticated
  using ((select privado.tengo_perfil()) and (oculta_en is null or (select privado.es_moderador())));

-- "restrictive": se suma a las demás reglas en lugar de ser una alternativa.
do $$
declare t text;
begin
  foreach t in array array['amistades', 'bloqueos', 'heladerias', 'confirmaciones', 'resenas',
    'resena_sabores', 'likes', 'comentarios', 'quiero_ir', 'favoritas'] loop
    execute format('create policy "solo cuentas activas" on public.%I as restrictive for insert to authenticated
      with check ((select privado.tengo_perfil()))', t);
  end loop;
  foreach t in array array['perfiles', 'amistades', 'resenas', 'favoritas'] loop
    execute format('create policy "solo cuentas activas al editar" on public.%I as restrictive for update to authenticated
      using ((select privado.tengo_perfil()))', t);
  end loop;
end $$;

-- ───────────── Límites por hora ─────────────

create table privado.actividad (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  accion text not null,
  hora timestamptz not null,
  cantidad integer not null,
  primary key (usuario_id, accion)
);
alter table privado.actividad enable row level security;

-- Cuenta aparte, y no las filas: así, borrar y volver a crear también suma.
create function privado.limitar() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  quien uuid := auth.uid();
  van integer;
begin
  -- Una fusión mueve filas de muchas personas: no cuenta como actividad de quien modera.
  if quien is null or current_setting('bocha.fusionando', true) = 'si' then return new; end if;
  insert into privado.actividad as a (usuario_id, accion, hora, cantidad)
  values (quien, tg_argv[0], date_trunc('hour', now()), 1)
  on conflict (usuario_id, accion) do update
    set cantidad = case when a.hora = excluded.hora then a.cantidad + 1 else 1 end, hora = excluded.hora
  returning cantidad into van;
  if van > tg_argv[1]::integer then
    raise exception 'demasiadas acciones en una hora' using errcode = 'BC429';
  end if;
  return new;
end $$;

create trigger a_limite before insert on public.resenas for each row execute function privado.limitar('resenar', '20');
create trigger a_limite_edicion before update of puntaje, texto, foto on public.resenas for each row execute function privado.limitar('editar', '60');
create trigger a_limite before insert on public.comentarios for each row execute function privado.limitar('comentar', '60');
create trigger a_limite before insert on public.likes for each row execute function privado.limitar('like', '300');
create trigger a_limite before insert on public.amistades for each row execute function privado.limitar('amistad', '30');
create trigger a_limite before insert on public.heladerias for each row execute function privado.limitar('cargar', '10');
create trigger a_limite before insert on public.confirmaciones for each row execute function privado.limitar('confirmar', '30');
create trigger a_limite_edicion before update of usuario, gusto, bio, foto on public.perfiles for each row execute function privado.limitar('perfil', '30');

-- ───────────── Avisos ─────────────

create table public.avisos (
  id uuid primary key default gen_random_uuid(),
  para_id uuid not null references public.perfiles (id) on delete cascade,
  -- Quién lo provocó. Null cuando avisa Bocha.
  de_id uuid references public.perfiles (id) on delete cascade,
  tipo text not null check (tipo in ('like', 'comentario', 'respuesta', 'pedido', 'amistad', 'verificada', 'moderacion')),
  resena_id uuid references public.resenas (id) on delete cascade,
  comentario_id uuid references public.comentarios (id) on delete cascade,
  heladeria_id uuid references public.heladerias (id) on delete cascade,
  creado_en timestamptz not null default now(),
  leido_en timestamptz
);
create index avisos_para on public.avisos (para_id, creado_en desc);
create index avisos_resena on public.avisos (resena_id);
create index avisos_comentario on public.avisos (comentario_id);
create index avisos_heladeria on public.avisos (heladeria_id);
create index avisos_de on public.avisos (de_id);
create unique index avisos_sin_repetir on public.avisos
  (para_id, de_id, tipo, resena_id, comentario_id, heladeria_id) nulls not distinct;

alter table public.avisos enable row level security;
revoke all on public.avisos from anon, authenticated;
grant select, update (leido_en) on public.avisos to authenticated;
create policy "ver los propios" on public.avisos for select to authenticated
  using (para_id = (select auth.uid()) and (select privado.tengo_perfil())
    and (de_id is null or de_id not in (select privado.ocultos())));
create policy "marcar los propios" on public.avisos for update to authenticated
  using (para_id = (select auth.uid())) with check (para_id = (select auth.uid()));

-- Repetir la acción no vuelve a avisar hasta el día siguiente.
create function privado.avisar(para uuid, de uuid, que text, resena uuid, comentario uuid, heladeria uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if para is null or para = de or exists (
    select 1 from public.bloqueos
    where (bloqueador_id = para and bloqueado_id = de) or (bloqueador_id = de and bloqueado_id = para)
  ) then return; end if;
  insert into public.avisos as a (para_id, de_id, tipo, resena_id, comentario_id, heladeria_id)
  values (para, de, que, resena, comentario, heladeria)
  on conflict (para_id, de_id, tipo, resena_id, comentario_id, heladeria_id) do update
    set creado_en = now(), leido_en = null where a.creado_en < now() - interval '1 day';
end $$;

create function privado.avisar_like() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform privado.avisar((select autor_id from public.resenas where id = new.resena_id),
    new.usuario_id, 'like', new.resena_id, null, null);
  return null;
end $$;
create trigger likes_avisar after insert on public.likes for each row execute function privado.avisar_like();

-- Se entera quien reseñó y quienes ya participaban de la conversación.
create function privado.avisar_comentario() returns trigger
language plpgsql security definer set search_path = '' as $$
declare autora uuid := (select autor_id from public.resenas where id = new.resena_id);
begin
  perform privado.avisar(autora, new.autor_id, 'comentario', new.resena_id, new.id, null);
  perform privado.avisar(c.autor_id, new.autor_id, 'respuesta', new.resena_id, new.id, null)
  from (select distinct autor_id from public.comentarios
        where resena_id = new.resena_id and oculto_en is null and autor_id is distinct from autora) c;
  return null;
end $$;
create trigger comentarios_avisar after insert on public.comentarios for each row execute function privado.avisar_comentario();

create function privado.avisar_amistad() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform privado.avisar(new.destinatario_id, new.solicitante_id, 'pedido', null, null, null);
  else
    perform privado.avisar(new.solicitante_id, new.destinatario_id, 'amistad', null, null, null);
  end if;
  return null;
end $$;
create trigger amistades_avisar_pedido after insert on public.amistades for each row execute function privado.avisar_amistad();
create trigger amistades_avisar_aceptada after update on public.amistades
for each row when (new.aceptada and not old.aceptada) execute function privado.avisar_amistad();

create function privado.avisar_verificada() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform privado.avisar(new.creada_por, null, 'verificada', null, null, new.id);
  return null;
end $$;
create trigger heladerias_avisar_verificada after update on public.heladerias
for each row when (old.verificada_en is null and new.verificada_en is not null) execute function privado.avisar_verificada();

-- Realtime transmite los cambios de esta tabla, respetando sus reglas.
alter publication supabase_realtime add table public.avisos;

-- ───────────── Fotos ─────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 2097152, array['image/webp']);

create function privado.cantidad_fotos() returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from storage.objects
  where bucket_id = 'fotos' and name like (select auth.uid())::text || '/%'
$$;

create policy "fotos: subir a la carpeta propia" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos'
    and name ~ ('^' || (select auth.uid())::text || '/[0-9a-f-]{36}\.webp$')
    and (select privado.tengo_perfil()) and (select privado.cantidad_fotos()) < 1000);
-- Si no podés ver la reseña o el perfil, tampoco su foto.
create policy "fotos: ver" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (
    name like (select auth.uid())::text || '/%'
    or exists (select 1 from public.resenas r where r.foto = objects.name)
    or exists (select 1 from public.perfiles p where p.foto = objects.name)));
create policy "fotos: borrar las propias" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and name like (select auth.uid())::text || '/%');

-- ───────────── Reportes ─────────────

create table public.reportes (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid default auth.uid() references public.perfiles (id) on delete set null,
  tipo text not null check (tipo in ('resena', 'comentario', 'perfil', 'heladeria')),
  -- Sin clave foránea porque apunta a cuatro tablas distintas según "tipo".
  objeto_id uuid not null,
  motivo text not null check (motivo in ('agresion', 'spam', 'privacidad', 'falso', 'duplicada', 'cerrada', 'otro')),
  detalle text not null default '' check (char_length(detalle) <= 500),
  creado_en timestamptz not null default now(),
  decision text check (decision in ('ocultado', 'descartado', 'fusionada')),
  resuelto_en timestamptz,
  unique (autor_id, tipo, objeto_id)
);
create index reportes_pendientes on public.reportes (tipo, objeto_id) where resuelto_en is null;
alter table public.reportes enable row level security;
revoke all on public.reportes from anon, authenticated;
grant insert (tipo, objeto_id, motivo, detalle) on public.reportes to authenticated;
-- Sin permiso de lectura: el panel los lee con las funciones de abajo.
create policy "reportar algo que veo" on public.reportes for insert to authenticated
  with check (autor_id = (select auth.uid()) and (select privado.tengo_perfil()) and case tipo
    when 'resena' then exists (select 1 from public.resenas r where r.id = objeto_id)
    when 'comentario' then exists (select 1 from public.comentarios c where c.id = objeto_id)
    when 'perfil' then exists (select 1 from public.perfiles p where p.id = objeto_id)
    when 'heladeria' then exists (select 1 from public.heladerias h where h.id = objeto_id)
  end);
create trigger a_limite before insert on public.reportes for each row execute function privado.limitar('reportar', '20');

-- ───────────── Moderación ─────────────

create table privado.registro_moderacion (
  id bigint generated always as identity primary key,
  moderador_id uuid references public.perfiles (id) on delete set null,
  accion text not null,
  tipo text not null,
  objeto_id uuid not null,
  detalle jsonb not null default '{}',
  cuando timestamptz not null default now()
);
alter table privado.registro_moderacion enable row level security;

create function privado.exigir_moderador() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not privado.es_moderador() then
    raise exception 'solo para moderación' using errcode = '42501';
  end if;
end $$;

create function public.soy_moderador() returns boolean
language sql stable set search_path = '' as $$ select privado.es_moderador() $$;

-- Una forma única de mostrar cualquier cosa reportable.
create view privado.moderables as
  select 'resena' as tipo, r.id, r.texto, p.usuario, r.id as resena_id, h.nombre as heladeria, r.foto, r.oculta_en
  from public.resenas r join public.heladerias h on h.id = r.heladeria_id left join public.perfiles p on p.id = r.autor_id
  union all
  select 'comentario', c.id, c.texto, p.usuario, c.resena_id, null, null, c.oculto_en
  from public.comentarios c left join public.perfiles p on p.id = c.autor_id
  union all
  select 'perfil', p.id, p.bio, p.usuario, null, null, p.foto, p.suspendido_en from public.perfiles p
  union all
  select 'heladeria', h.id, concat_ws(', ', h.direccion, h.barrio), p.usuario, null, h.nombre, null, h.oculta_en
  from public.heladerias h left join public.perfiles p on p.id = h.creada_por;

create function public.panel_reportes()
returns table (tipo text, objeto_id uuid, cantidad integer, motivos text[], detalles text[], desde timestamptz,
  texto text, usuario text, resena_id uuid, heladeria text, foto text, oculto boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_moderador();
  return query
    select r.tipo, r.objeto_id, count(*)::integer, array_agg(distinct r.motivo),
      coalesce(array_agg(r.detalle) filter (where r.detalle <> ''), '{}'), min(r.creado_en),
      m.texto, m.usuario, m.resena_id, m.heladeria, m.foto, m.oculta_en is not null
    from public.reportes r join privado.moderables m on m.tipo = r.tipo and m.id = r.objeto_id
    where r.resuelto_en is null
    group by r.tipo, r.objeto_id, m.texto, m.usuario, m.resena_id, m.heladeria, m.foto, m.oculta_en
    order by 3 desc, 6 limit 100;
end $$;

create function public.panel_ocultos()
returns table (tipo text, objeto_id uuid, texto text, usuario text, resena_id uuid, heladeria text, oculto_en timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_moderador();
  return query select m.tipo, m.id, m.texto, m.usuario, m.resena_id, m.heladeria, m.oculta_en
    from privado.moderables m where m.oculta_en is not null order by m.oculta_en desc limit 100;
end $$;

-- Nada se borra: ocultar se puede deshacer.
create function public.moderar(que text, cual uuid, ocultar boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  momento timestamptz := case when ocultar then now() end;
  autora uuid;
begin
  perform privado.exigir_moderador();
  case que
    when 'resena' then
      update public.resenas set oculta_en = momento where id = cual returning autor_id into autora;
    when 'comentario' then
      update public.comentarios set oculto_en = momento where id = cual returning autor_id into autora;
    when 'heladeria' then
      update public.heladerias set oculta_en = momento where id = cual;
    when 'perfil' then
      if exists (select 1 from privado.moderadores where usuario_id = cual) then
        raise exception 'no se puede suspender a quien modera' using errcode = '42501';
      end if;
      update public.perfiles set suspendido_en = momento where id = cual;
    else raise exception 'tipo desconocido' using errcode = '22023';
  end case;
  if not found then raise exception 'no existe' using errcode = 'P0002'; end if;

  if ocultar then
    update public.reportes set resuelto_en = now(), decision = 'ocultado'
    where tipo = que and objeto_id = cual and resuelto_en is null;
    if que = 'resena' then
      perform privado.avisar(autora, null, 'moderacion', cual, null, null);
    elsif que = 'comentario' then
      perform privado.avisar(autora, null, 'moderacion', (select resena_id from public.comentarios where id = cual), cual, null);
    end if;
  end if;
  insert into privado.registro_moderacion (moderador_id, accion, tipo, objeto_id)
  values (auth.uid(), case when ocultar then 'ocultar' else 'mostrar' end, que, cual);
end $$;

create function public.descartar_reportes(que text, cual uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir_moderador();
  update public.reportes set resuelto_en = now(), decision = 'descartado'
  where tipo = que and objeto_id = cual and resuelto_en is null;
  insert into privado.registro_moderacion (moderador_id, accion, tipo, objeto_id)
  values (auth.uid(), 'descartar', que, cual);
end $$;

-- Pasa todo lo de la repetida a la correcta. Donde ya había uno igual, queda el de la correcta;
-- si alguien reseñó las dos, queda la reseña más nueva y la otra se guarda en el registro.
create function public.fusionar_heladerias(repetida uuid, correcta uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare perdidas jsonb;
begin
  perform privado.exigir_moderador();
  perform set_config('bocha.fusionando', 'si', true);
  if repetida = correcta then raise exception 'es la misma' using errcode = '22023'; end if;
  -- Siempre en el mismo orden, para que dos fusiones cruzadas no se traben entre sí.
  perform 1 from public.heladerias where id in (repetida, correcta) order by id for update;
  if (select count(*) from public.heladerias where id in (repetida, correcta)) <> 2 then
    raise exception 'no existe' using errcode = 'P0002';
  end if;

  with repetidas as (
    select id, row_number() over (partition by autor_id order by coalesce(editada_en, creada_en) desc, id) as n
    from public.resenas where heladeria_id in (repetida, correcta) and autor_id is not null
  ), borradas as (
    delete from public.resenas r using repetidas x where x.id = r.id and x.n > 1
    returning r.id, r.autor_id, r.puntaje, r.texto, r.creada_en
  )
  select coalesce(jsonb_agg(to_jsonb(b)), '[]') into perdidas from borradas b;
  update public.resenas set heladeria_id = correcta where heladeria_id = repetida;

  insert into public.quiero_ir (usuario_id, heladeria_id, creado_en)
    select usuario_id, correcta, creado_en from public.quiero_ir where heladeria_id = repetida on conflict do nothing;
  update public.favoritas f set heladeria_id = correcta where heladeria_id = repetida
    and not exists (select 1 from public.favoritas g where g.usuario_id = f.usuario_id and g.heladeria_id = correcta);
  insert into public.confirmaciones (heladeria_id, usuario_id, creada_en)
    select correcta, c.usuario_id, c.creada_en from public.confirmaciones c
    where c.heladeria_id = repetida
      and c.usuario_id is distinct from (select creada_por from public.heladerias where id = correcta)
    on conflict do nothing;

  update public.reportes set resuelto_en = now(), decision = 'fusionada'
  where tipo = 'heladeria' and objeto_id = repetida and resuelto_en is null;
  insert into privado.registro_moderacion (moderador_id, accion, tipo, objeto_id, detalle)
  select auth.uid(), 'fusionar', 'heladeria', correcta,
    jsonb_build_object('repetida', to_jsonb(h) - 'ubicacion', 'resenas_descartadas', perdidas)
  from public.heladerias h where h.id = repetida;
  delete from public.heladerias where id = repetida;
  perform set_config('bocha.fusionando', '', true);
end $$;

-- ───────────── Reseñar en un solo paso ─────────────

-- Reseña y sabores se guardan juntos o no se guarda nada. Corre con los permisos
-- de quien llama, así que las reglas de cada tabla siguen valiendo.
create function public.guardar_resena(heladeria uuid, nota numeric, comentario text, ruta_foto text, gustos smallint[])
returns uuid language plpgsql set search_path = '' as $$
declare esta uuid;
begin
  if cardinality(gustos) > 8 then raise exception 'demasiados sabores' using errcode = '22023'; end if;
  update public.resenas set puntaje = nota, texto = comentario, foto = ruta_foto
  where autor_id = auth.uid() and heladeria_id = heladeria returning id into esta;
  if esta is null then
    insert into public.resenas (heladeria_id, puntaje, texto, foto)
    values (heladeria, nota, comentario, ruta_foto) returning id into esta;
  end if;
  delete from public.resena_sabores where resena_id = esta and sabor_id <> all (gustos);
  insert into public.resena_sabores (resena_id, sabor_id) select esta, unnest(gustos) on conflict do nothing;
  return esta;
end $$;

-- ───────────── Cuenta ─────────────

-- A quien bloqueé no lo puedo ver, así que la lista para desbloquear necesita su propia puerta.
create function public.mis_bloqueados() returns table (id uuid, usuario text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.usuario from public.bloqueos b join public.perfiles p on p.id = b.bloqueado_id
  where b.bloqueador_id = (select auth.uid()) order by p.usuario
$$;

-- Las fotos las borra antes la app: viven en el depósito, no en las tablas.
create function public.borrar_mi_cuenta(borrar_textos boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare quien uuid := auth.uid();
begin
  if quien is null then raise exception 'sin sesión' using errcode = '42501'; end if;
  if borrar_textos then
    delete from public.comentarios where autor_id = quien;
    delete from public.resenas where autor_id = quien;
  end if;
  delete from auth.users where id = quien;
end $$;

-- ───────────── Vistas para las pantallas ─────────────
-- "security_invoker": aplican las reglas de quien mira, no las del dueño.

create view public.resenas_completas with (security_invoker = true) as
select r.id, r.autor_id, r.heladeria_id, r.puntaje::float8 as puntaje, r.texto, r.foto, r.creada_en, r.editada_en,
  r.oculta_en is not null as oculta,
  p.usuario, p.gusto, p.foto as foto_autor,
  h.nombre as heladeria, h.barrio, h.verificada_en is not null as verificada,
  coalesce(r.autor_id in (select privado.mis_amigos()), false) as de_amigo,
  (select count(*) from public.likes l where l.resena_id = r.id)::integer as likes,
  exists (select 1 from public.likes l where l.resena_id = r.id and l.usuario_id = (select auth.uid())) as me_gusta,
  (select count(*) from public.comentarios c where c.resena_id = r.id)::integer as comentarios,
  coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'nombre', s.nombre, 'color', s.color) order by s.nombre)
    from public.resena_sabores rs join public.sabores s on s.id = rs.sabor_id where rs.resena_id = r.id), '[]') as sabores
from public.resenas r
join public.heladerias h on h.id = r.heladeria_id
left join public.perfiles p on p.id = r.autor_id;

create view public.perfiles_completos with (security_invoker = true) as
select p.id, p.usuario, p.gusto, p.bio, p.foto,
  (select count(*) from public.resenas r where r.autor_id = p.id)::integer as resenas,
  privado.cantidad_amigos(p.id) as amigos,
  case when p.id = (select auth.uid()) then 'yo'
    when a.aceptada then 'amigo'
    when a.solicitante_id = p.id then 'recibida'
    when a.destinatario_id = p.id then 'enviada'
    else 'nada' end as relacion
from public.perfiles p
left join public.amistades a on (a.solicitante_id = p.id and a.destinatario_id = (select auth.uid()))
  or (a.destinatario_id = p.id and a.solicitante_id = (select auth.uid()));

create view public.avisos_completos with (security_invoker = true) as
select a.id, a.tipo, a.creado_en, a.leido_en is not null as leido, a.resena_id, a.comentario_id, a.heladeria_id,
  p.usuario, p.gusto, p.foto,
  coalesce(h.nombre, hr.nombre) as heladeria
from public.avisos a
left join public.perfiles p on p.id = a.de_id
left join public.resenas r on r.id = a.resena_id
left join public.heladerias hr on hr.id = r.heladeria_id
left join public.heladerias h on h.id = a.heladeria_id
-- Si lo que motivó el aviso ya no se puede ver, el aviso tampoco.
where (a.resena_id is null or hr.id is not null) and (a.heladeria_id is null or h.id is not null);

create view public.sabores_por_heladeria with (security_invoker = true) as
select r.heladeria_id, s.id as sabor_id, s.nombre, s.color, count(*)::integer as veces
from public.resena_sabores rs
join public.resenas r on r.id = rs.resena_id
join public.sabores s on s.id = rs.sabor_id
group by r.heladeria_id, s.id;

-- A propósito NO usa "security_invoker": el promedio tiene que ser el mismo para todos,
-- aunque hayas bloqueado a alguien. Solo muestra totales, nunca quién puso qué.
--
-- "ajustado" ordena el ranking: es como si cada heladería arrancara con cinco reseñas
-- en el promedio general. Con pocas pesa mucho, con muchas casi nada.
create view public.puntajes with (security_invoker = false) as
with validas as (
  select r.heladeria_id, r.puntaje from public.resenas r
  left join public.perfiles p on p.id = r.autor_id
  where r.oculta_en is null and p.suspendido_en is null and (select privado.tengo_perfil())
), general as (select avg(puntaje) as media from validas)
select v.heladeria_id, count(*)::integer as cantidad,
  round(avg(v.puntaje), 1)::float8 as promedio,
  ((5 * g.media + sum(v.puntaje)) / (5 + count(*)))::float8 as ajustado,
  array[
    count(*) filter (where puntaje = 0.5), count(*) filter (where puntaje = 1),
    count(*) filter (where puntaje = 1.5), count(*) filter (where puntaje = 2),
    count(*) filter (where puntaje = 2.5), count(*) filter (where puntaje = 3),
    count(*) filter (where puntaje = 3.5), count(*) filter (where puntaje = 4),
    count(*) filter (where puntaje = 4.5), count(*) filter (where puntaje = 5)
  ]::integer[] as histograma
from validas v cross join general g
group by v.heladeria_id, g.media;

revoke all on public.resenas_completas, public.perfiles_completos, public.avisos_completos,
  public.sabores_por_heladeria, public.puntajes from anon, authenticated;
grant select on public.resenas_completas, public.perfiles_completos, public.avisos_completos,
  public.sabores_por_heladeria, public.puntajes to authenticated;

-- ───────────── Quién puede llamar a cada función ─────────────

revoke all on all functions in schema privado from public;
grant execute on function privado.mis_amigos(), privado.cantidad_amigos(uuid), privado.es_moderador(),
  privado.cantidad_fotos() to authenticated;

revoke all on function public.soy_moderador(), public.panel_reportes(), public.panel_ocultos(),
  public.moderar(text, uuid, boolean), public.descartar_reportes(text, uuid), public.fusionar_heladerias(uuid, uuid),
  public.guardar_resena(uuid, numeric, text, text, smallint[]), public.mis_bloqueados(),
  public.borrar_mi_cuenta(boolean) from public, anon;
grant execute on function public.soy_moderador(), public.panel_reportes(), public.panel_ocultos(),
  public.moderar(text, uuid, boolean), public.descartar_reportes(text, uuid), public.fusionar_heladerias(uuid, uuid),
  public.guardar_resena(uuid, numeric, text, text, smallint[]), public.mis_bloqueados(),
  public.borrar_mi_cuenta(boolean) to authenticated;
