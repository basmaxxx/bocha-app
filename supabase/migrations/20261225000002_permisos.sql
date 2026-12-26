-- Bocha: quién puede ver y tocar cada cosa.
--
-- Hay dos llaves y hacen falta las dos:
--   GRANT   qué operaciones y columnas puede usar un rol
--   POLICY  sobre qué filas
-- Sin sesión (rol anon) no hay ningún permiso: solo se ve la portada.

-- ───────────── Funciones de apoyo ─────────────
-- "security definer": corren con permisos del dueño, para poder consultar
-- bloqueos ajenos sin mostrárselos a nadie.

create function privado.tengo_perfil() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = (select auth.uid()))
$$;

-- El único lugar que decide a quién no veo: quienes bloqueé y quienes me bloquearon.
create function privado.ocultos() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select bloqueado_id from public.bloqueos where bloqueador_id = (select auth.uid())
  union
  select bloqueador_id from public.bloqueos where bloqueado_id = (select auth.uid())
$$;

revoke all on all functions in schema privado from public;
grant usage on schema privado to authenticated;
grant execute on function privado.tengo_perfil(), privado.ocultos() to authenticated;

-- ───────────── Todo cerrado ─────────────

alter table public.perfiles enable row level security;
alter table public.amistades enable row level security;
alter table public.bloqueos enable row level security;
alter table public.heladerias enable row level security;
alter table public.confirmaciones enable row level security;
alter table public.sabores enable row level security;
alter table public.resenas enable row level security;
alter table public.resena_sabores enable row level security;
alter table public.likes enable row level security;
alter table public.comentarios enable row level security;
alter table public.quiero_ir enable row level security;
alter table public.favoritas enable row level security;

revoke all on all tables in schema public from anon, authenticated;

-- ───────────── Perfiles ─────────────

grant select (id, usuario, gusto, bio, creado_en) on public.perfiles to authenticated;
grant insert (id, usuario, gusto, bio, confirmo_16) on public.perfiles to authenticated;
grant update (usuario, gusto, bio) on public.perfiles to authenticated;

-- El propio se ve siempre: así sabemos si falta completar el registro.
create policy "ver el propio" on public.perfiles for select to authenticated
  using (id = (select auth.uid()));
create policy "ver los demás" on public.perfiles for select to authenticated
  using ((select privado.tengo_perfil()) and id not in (select privado.ocultos()));
create policy "crear el propio" on public.perfiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "editar el propio" on public.perfiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ───────────── Amistades ─────────────

grant select, delete on public.amistades to authenticated;
grant insert (destinatario_id) on public.amistades to authenticated;
grant update (aceptada) on public.amistades to authenticated;

create policy "ver las propias" on public.amistades for select to authenticated
  using ((select auth.uid()) in (solicitante_id, destinatario_id));
create policy "pedir amistad" on public.amistades for insert to authenticated
  with check (solicitante_id = (select auth.uid()) and destinatario_id not in (select privado.ocultos()));
-- Solo acepta quien recibió el pedido.
create policy "aceptar un pedido" on public.amistades for update to authenticated
  using (destinatario_id = (select auth.uid()) and not aceptada)
  with check (destinatario_id = (select auth.uid()) and aceptada);
create policy "cancelar, rechazar o terminar" on public.amistades for delete to authenticated
  using ((select auth.uid()) in (solicitante_id, destinatario_id));

-- ───────────── Bloqueos ─────────────

grant select, delete on public.bloqueos to authenticated;
grant insert (bloqueado_id) on public.bloqueos to authenticated;

-- La persona bloqueada no tiene forma de enterarse por acá.
create policy "ver los propios" on public.bloqueos for select to authenticated
  using (bloqueador_id = (select auth.uid()));
create policy "bloquear" on public.bloqueos for insert to authenticated
  with check (bloqueador_id = (select auth.uid()));
create policy "desbloquear" on public.bloqueos for delete to authenticated
  using (bloqueador_id = (select auth.uid()));

-- ───────────── Heladerías ─────────────

grant select on public.heladerias, public.confirmaciones, public.sabores to authenticated;
-- creada_por y verificada_en no se pueden mandar: las completa la base.
grant insert (nombre, direccion, barrio, lat, lng) on public.heladerias to authenticated;
grant insert (heladeria_id) on public.confirmaciones to authenticated;

create policy "ver" on public.heladerias for select to authenticated
  using ((select privado.tengo_perfil()));
create policy "cargar" on public.heladerias for insert to authenticated
  with check (creada_por = (select auth.uid()));

create policy "ver" on public.confirmaciones for select to authenticated
  using ((select privado.tengo_perfil()) and usuario_id not in (select privado.ocultos()));
create policy "confirmar una ajena" on public.confirmaciones for insert to authenticated
  with check (
    usuario_id = (select auth.uid())
    and exists (
      select 1 from public.heladerias h
      where h.id = heladeria_id and h.creada_por is distinct from (select auth.uid())
    )
  );

create policy "ver" on public.sabores for select to authenticated
  using ((select privado.tengo_perfil()));

-- ───────────── Reseñas ─────────────

grant select, delete on public.resenas to authenticated;
grant insert (heladeria_id, puntaje, texto) on public.resenas to authenticated;
grant update (puntaje, texto) on public.resenas to authenticated;

create policy "ver" on public.resenas for select to authenticated
  using ((select privado.tengo_perfil())
    and (autor_id is null or autor_id not in (select privado.ocultos())));
create policy "escribir la propia" on public.resenas for insert to authenticated
  with check (autor_id = (select auth.uid()));
create policy "editar la propia" on public.resenas for update to authenticated
  using (autor_id = (select auth.uid())) with check (autor_id = (select auth.uid()));
create policy "borrar la propia" on public.resenas for delete to authenticated
  using (autor_id = (select auth.uid()));

-- Las tablas que cuelgan de una reseña consultan "resenas", que aplica sus
-- propias reglas: si no podés ver la reseña, tampoco ves ni tocás lo de abajo.

grant select, insert, delete on public.resena_sabores to authenticated;
create policy "ver" on public.resena_sabores for select to authenticated
  using (exists (select 1 from public.resenas r where r.id = resena_id));
create policy "marcar en la propia" on public.resena_sabores for insert to authenticated
  with check (exists (select 1 from public.resenas r where r.id = resena_id and r.autor_id = (select auth.uid())));
create policy "desmarcar en la propia" on public.resena_sabores for delete to authenticated
  using (exists (select 1 from public.resenas r where r.id = resena_id and r.autor_id = (select auth.uid())));

grant select, delete on public.likes to authenticated;
grant insert (resena_id) on public.likes to authenticated;
create policy "ver" on public.likes for select to authenticated
  using (usuario_id not in (select privado.ocultos())
    and exists (select 1 from public.resenas r where r.id = resena_id));
create policy "dar like" on public.likes for insert to authenticated
  with check (usuario_id = (select auth.uid())
    and exists (select 1 from public.resenas r where r.id = resena_id));
create policy "sacar el propio" on public.likes for delete to authenticated
  using (usuario_id = (select auth.uid()));

grant select, delete on public.comentarios to authenticated;
grant insert (resena_id, texto) on public.comentarios to authenticated;
create policy "ver" on public.comentarios for select to authenticated
  using ((autor_id is null or autor_id not in (select privado.ocultos()))
    and exists (select 1 from public.resenas r where r.id = resena_id));
create policy "comentar" on public.comentarios for insert to authenticated
  with check (autor_id = (select auth.uid())
    and exists (select 1 from public.resenas r where r.id = resena_id));
create policy "borrar el propio" on public.comentarios for delete to authenticated
  using (autor_id = (select auth.uid()));

-- ───────────── Listas personales ─────────────

-- "Quiero ir" es privada; las favoritas se muestran en el perfil.
grant select, delete on public.quiero_ir to authenticated;
grant insert (heladeria_id) on public.quiero_ir to authenticated;
create policy "ver la propia" on public.quiero_ir for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy "agregar" on public.quiero_ir for insert to authenticated
  with check (usuario_id = (select auth.uid()));
create policy "quitar" on public.quiero_ir for delete to authenticated
  using (usuario_id = (select auth.uid()));

grant select, delete on public.favoritas to authenticated;
grant insert (posicion, heladeria_id), update (heladeria_id) on public.favoritas to authenticated;
create policy "ver" on public.favoritas for select to authenticated
  using ((select privado.tengo_perfil()) and usuario_id not in (select privado.ocultos()));
create policy "agregar" on public.favoritas for insert to authenticated
  with check (usuario_id = (select auth.uid()));
create policy "cambiar" on public.favoritas for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
create policy "quitar" on public.favoritas for delete to authenticated
  using (usuario_id = (select auth.uid()));
