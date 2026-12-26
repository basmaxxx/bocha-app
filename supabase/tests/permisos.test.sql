-- Intenta romper los permisos haciéndose pasar por distintas personas.
-- Todo corre en una transacción que se deshace al final.
begin;
create extension if not exists pgtap with schema extensions;
select plan(64);
create schema pruebas;
grant usage on schema pruebas to anon, authenticated;

create function pruebas.soy(quien text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('role', 'authenticated', 'sub', '00000000-0000-0000-0000-0000000000' || quien)::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function pruebas.soy_admin() returns void language plpgsql as $$
begin perform set_config('role', 'postgres', true); end $$;


-- a1 ana, b2 beto, c3 caro, d4 dani; e5 entró con Google pero no eligió usuario
insert into auth.users (id, email) select ('00000000-0000-0000-0000-0000000000' || x)::uuid, x || '@prueba.test'
from unnest(array['a1', 'b2', 'c3', 'd4', 'e5']) x;

-- Las importadas estorban para contar; vuelven con el rollback.
delete from heladerias;

-- ── Registro ──
select pruebas.soy('a1');
select lives_ok($$ insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'ana', true) $$, 'ana crea su perfil');
select throws_ok($$ insert into perfiles (id, usuario, confirmo_16) values ('00000000-0000-0000-0000-0000000000b2', 'falso', true) $$, '42501', null, 'no puede crear un perfil a nombre de otro');
select pruebas.soy('b2');
select throws_ok($$ insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'ana', true) $$, '23505', null, 'usuario repetido');
select throws_ok($$ insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'Beto', true) $$, '23514', null, 'usuario con mayúsculas');
select throws_ok($$ insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'be..to', true) $$, '23514', null, 'usuario con dos puntos seguidos');
select throws_ok($$ insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'soporte', true) $$, '23514', null, 'usuario reservado');
select throws_ok($$ insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'beto', false) $$, '23514', null, 'sin confirmar los 16 años');
select lives_ok($$ insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'beto.pistacho', true) $$, 'beto crea su perfil');
select pruebas.soy('c3');
insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'caro', true);
select pruebas.soy('d4');
insert into perfiles (id, usuario, confirmo_16) values (auth.uid(), 'dani', true);

-- ── Sin sesión ──
select set_config('request.jwt.claims', '', true), set_config('role', 'anon', true);
select throws_ok('select id from perfiles', '42501', null, 'sin sesión no se ven perfiles');
select throws_ok('select * from heladerias', '42501', null, 'sin sesión no se ven heladerías');
select throws_ok($$ select * from heladerias_parecidas('x', -34.6, -58.4) $$, '42501', null, 'ni se pueden buscar parecidas');
select throws_ok('select * from resenas', '42501', null, 'sin sesión no se ven reseñas');

-- ── Heladerías ──
select pruebas.soy('a1');
select lives_ok($$ insert into heladerias (nombre, direccion, lat, lng) values ('La Veredita', 'Calle de prueba 123', -34.63, -58.42) $$, 'ana carga una heladería');
select is((select creada_por from heladerias), auth.uid(), 'queda a nombre de ana');
select throws_ok($$ insert into heladerias (nombre, direccion, lat, lng, verificada_en) values ('Trucha', 'Calle 1', -34.63, -58.42, now()) $$, '42501', null, 'no puede cargarla ya verificada');
select is((select barrio from heladerias), 'Boedo', 'el barrio lo calcula la base');
select throws_ok($$ insert into heladerias (nombre, direccion, barrio, lat, lng) values ('Trucha', 'Calle 1', 'Palermo', -34.63, -58.42) $$, '42501', null, 'no puede inventar el barrio');
select throws_ok($$ insert into heladerias (nombre, direccion, lat, lng) values ('Lejana', 'Calle 1', -32.95, -60.66) $$, 'BC001', null, 'en Rosario no');
select throws_ok($$ insert into heladerias (nombre, direccion, lat, lng) values ('Cruzando', 'Calle 1', -34.665, -58.365) $$, 'BC001', null, 'en Avellaneda tampoco, aunque esté cerca');
select throws_ok($$ insert into heladerias (nombre, lat, lng) values ('Sin calle', -34.63, -58.42) $$, '23514', null, 'a mano hace falta la dirección');
select throws_ok($$ insert into heladerias (nombre, direccion, lat, lng, osm_id) values ('Trucha', 'Calle 1', -34.63, -58.42, 'node/1') $$, '42501', null, 'no puede hacerla pasar por importada');
select throws_ok('select * from barrios', '42501', null, 'los límites de barrios no se publican');

-- ── Duplicadas ──
select is((select count(*)::int from heladerias_parecidas('HELADERIA VEREDITA', -34.6303, -58.42)), 1, 'reconoce el nombre sin artículo, acentos ni mayúsculas');
select is((select count(*)::int from heladerias_parecidas('Heladería Don Anselmo', -34.63, -58.42)), 0, 'otro nombre en la misma cuadra no es duplicada');
select is((select count(*)::int from heladerias_parecidas('La Veredita', -34.633, -58.42)), 0, 'mismo nombre a 300 metros es otra sucursal');
select throws_ok($$ update heladerias set verificada_en = now() $$, '42501', null, 'no puede verificarla a mano');
select throws_ok($$ insert into confirmaciones (heladeria_id) select id from heladerias $$, '42501', null, 'no puede confirmar la propia');

-- ── Reseñas ──
select lives_ok($$ insert into resenas (heladeria_id, puntaje, texto) select id, 4.5, 'Muy rica' from heladerias $$, 'ana reseña');
select throws_ok($$ insert into resenas (heladeria_id, puntaje) select id, 3 from heladerias $$, '23505', null, 'una sola reseña por heladería');
select pruebas.soy('b2');
select throws_ok($$ insert into resenas (heladeria_id, puntaje) select id, 4.3 from heladerias $$, '23514', null, 'solo bochas enteras o medias');
select throws_ok($$ insert into resenas (heladeria_id, puntaje) select id, 5.5 from heladerias $$, '23514', null, 'máximo cinco');
select throws_ok($$ insert into resenas (heladeria_id, puntaje, autor_id) select id, 1, '00000000-0000-0000-0000-0000000000c3' from heladerias $$, '42501', null, 'no puede reseñar en nombre de caro');
select is((select count(*)::int from resenas), 1, 'beto ve la reseña de ana sin ser amigos');
update resenas set texto = 'hackeado', puntaje = 0.5;
delete from resenas;
select is((select texto from resenas), 'Muy rica', 'beto no pudo editar ni borrar la reseña de ana');
select throws_ok($$ insert into resena_sabores select r.id, s.id from resenas r, sabores s limit 1 $$, '42501', null, 'beto no puede marcar sabores en una reseña ajena');

-- ── Likes y comentarios ──
select lives_ok($$ insert into likes (resena_id) select id from resenas $$, 'beto da like');
select throws_ok($$ insert into likes (resena_id) select id from resenas $$, '23505', null, 'no hay doble like');
select throws_ok($$ insert into likes (resena_id, usuario_id) select id, '00000000-0000-0000-0000-0000000000c3' from resenas $$, '42501', null, 'ni like en nombre de caro');
select lives_ok($$ insert into comentarios (resena_id, texto) select id, 'Coincido' from resenas $$, 'beto comenta');
select throws_ok($$ insert into comentarios (resena_id, texto) select id, '   ' from resenas $$, '23514', null, 'comentario vacío');
select pruebas.soy('c3');
delete from likes; delete from comentarios;
select is((select count(*)::int from likes) + (select count(*)::int from comentarios), 2, 'caro no puede borrar lo de beto');

-- ── Amistad ──
select pruebas.soy('b2');
select lives_ok($$ insert into amistades (destinatario_id) values ('00000000-0000-0000-0000-0000000000a1') $$, 'beto pide amistad a ana');
select throws_ok($$ insert into amistades (destinatario_id, aceptada) values ('00000000-0000-0000-0000-0000000000c3', true) $$, '42501', null, 'no puede mandarla ya aceptada');
select is((select aceptada from amistades), false, 'el pedido queda pendiente');
update amistades set aceptada = true;
select is((select aceptada from amistades), false, 'beto no puede aceptar su propio pedido');
select pruebas.soy('a1');
select throws_ok($$ insert into amistades (destinatario_id) values ('00000000-0000-0000-0000-0000000000b2') $$, '23505', null, 'el pedido cruzado no duplica');
select pruebas.soy('c3');
select is((select count(*)::int from amistades), 0, 'caro no ve pedidos ajenos');
select pruebas.soy('a1');
update amistades set aceptada = true;
select is((select aceptada from amistades), true, 'ana acepta');

-- ── Verificación por tres personas ──
select pruebas.soy('b2'); insert into confirmaciones (heladeria_id) select id from heladerias;
select throws_ok($$ insert into confirmaciones (heladeria_id) select id from heladerias $$, '23505', null, 'beto no puede confirmar dos veces');
select pruebas.soy('c3'); insert into confirmaciones (heladeria_id) select id from heladerias;
select is((select verificada_en from heladerias), null, 'con dos confirmaciones sigue sin verificar');
select pruebas.soy('d4'); insert into confirmaciones (heladeria_id) select id from heladerias;
select isnt((select verificada_en from heladerias), null, 'con la tercera queda verificada');

-- ── Listas ──
insert into quiero_ir (heladeria_id) select id from heladerias;
insert into favoritas (posicion, heladeria_id) select 1, id from heladerias;
select pruebas.soy('c3');
select is((select count(*)::int from quiero_ir), 0, 'quiero ir es privada');
select is((select count(*)::int from favoritas), 1, 'las favoritas se ven');
select throws_ok($$ insert into favoritas (posicion, heladeria_id) select 5, id from heladerias $$, '23514', null, 'son cuatro como máximo');

-- ── Bloqueos ──
select pruebas.soy('a1');
insert into bloqueos (bloqueado_id) values ('00000000-0000-0000-0000-0000000000b2');
select is((select count(*)::int from amistades), 0, 'bloquear termina la amistad');
select is((select count(*)::int from comentarios), 0, 'ana deja de ver los comentarios de beto');
select pruebas.soy('b2');
select is((select count(*)::int from perfiles where usuario = 'ana') + (select count(*)::int from resenas), 0, 'beto ya no ve a ana ni sus reseñas');
select is((select count(*)::int from bloqueos), 0, 'beto no se entera del bloqueo');
select throws_ok($$ insert into amistades (destinatario_id) values ('00000000-0000-0000-0000-0000000000a1') $$, '42501', null, 'beto no puede volver a pedir amistad');

-- ── Datos privados ──
select throws_ok('select confirmo_16 from perfiles', '42501', null, 'la confirmación de edad no se puede leer');
select pruebas.soy('e5');
select is((select count(*)::int from perfiles) + (select count(*)::int from heladerias) + (select count(*)::int from resenas), 0, 'sin elegir usuario no se ve nada');

-- ── Borrar la cuenta ──
select pruebas.soy_admin();
delete from auth.users where id = '00000000-0000-0000-0000-0000000000a1';
select is((select autor_id::text || texto from resenas), null, 'la reseña de ana queda sin autora');
select is((select texto from resenas), 'Muy rica', 'pero conserva el texto');

-- ── Red de seguridad para tablas futuras ──
select is((select count(*)::int from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity), 0, 'todas las tablas tienen RLS');

select * from finish();
rollback;
