-- Fotos, avisos, límites, moderación y borrado de cuenta.
-- Todo corre en una transacción que se deshace al final.
begin;
create extension if not exists pgtap with schema extensions;
select plan(61);

-- Aparta lo que haya cargado en la base local. No se pierde: el rollback del final deshace todo.
set local storage.allow_delete_query = 'true';
delete from storage.objects where bucket_id = 'fotos';
delete from reportes;
delete from comentarios;
delete from resenas;
delete from auth.users;
create schema pruebas;
grant usage on schema pruebas to anon, authenticated;
create function pruebas.soy(quien text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('role', 'authenticated', 'sub', '00000000-0000-0000-0000-0000000000' || quien)::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function pruebas.soy_admin() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'postgres', true);
end $$;
create function pruebas.id(quien text) returns uuid language sql immutable as $$ select ('00000000-0000-0000-0000-0000000000' || quien)::uuid $$;
-- Una foto con nombre válido en la carpeta de alguien.
create function pruebas.foto(quien text, n int) returns text language sql immutable as $$
  select pruebas.id(quien) || '/00000000-0000-0000-0000-' || lpad(n::text, 12, '0') || '.webp' $$;

delete from heladerias;
insert into auth.users (id, email) select pruebas.id(x), x || '@prueba.test' from unnest(array['a1', 'b2', 'c3', 'd4', 'f6']) x;
insert into perfiles (id, usuario, confirmo_16) values
  (pruebas.id('a1'), 'ana', true), (pruebas.id('b2'), 'beto', true), (pruebas.id('c3'), 'caro', true),
  (pruebas.id('d4'), 'dani', true), (pruebas.id('f6'), 'moni', true);
insert into privado.moderadores (usuario_id) values (pruebas.id('f6'));
insert into heladerias (id, nombre, direccion, lat, lng, creada_por) values
  (pruebas.id('10'), 'La Veredita', 'Calle 123', -34.63, -58.42, pruebas.id('a1')),
  (pruebas.id('20'), 'Veredita', 'Calle 125', -34.6301, -58.42, pruebas.id('b2'));

-- ── Reseñar ──
select pruebas.soy('a1');
select lives_ok($$ select guardar_resena(pruebas.id('10'), 4.5, 'Muy rica', pruebas.foto('a1', 1), array[1, 10]::smallint[]) $$, 'ana reseña con foto y sabores');
select is((select jsonb_array_length(sabores) from resenas_completas), 2, 'quedan los dos sabores');
select lives_ok($$ select guardar_resena(pruebas.id('10'), 4.5, 'Muy rica', pruebas.foto('a1', 1), array[10]::smallint[]) $$, 'la guarda de nuevo con un sabor menos');
select is((select count(*)::int from resenas), 1, 'sigue siendo una sola');
select is((select jsonb_array_length(sabores) from resenas_completas), 1, 'con un solo sabor');
select is((select editada_en from resenas), null, 'cambiar solo sabores no la marca como editada');
select throws_ok($$ select guardar_resena(pruebas.id('10'), 4, '', pruebas.foto('b2', 1), '{}') $$, '23514', null, 'no puede usar una foto de beto');
select throws_ok($$ select guardar_resena(pruebas.id('10'), 4, '', 'https://malo.example/x.webp', '{}') $$, '23514', null, 'ni una dirección externa');
select throws_ok($$ select guardar_resena(pruebas.id('10'), 4, '', null, array[1,2,3,4,5,6,7,8,9]::smallint[]) $$, '22023', null, 'ocho sabores como máximo');
select throws_ok($$ update resenas set oculta_en = null $$, '42501', null, 'no puede tocar la moderación');
select throws_ok($$ update perfiles set suspendido_en = null $$, '42501', null, 'ni la suspensión');

-- ── Fotos en el depósito ──
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('fotos', pruebas.foto('b2', 9)) $$, '42501', null, 'ana no puede subir a la carpeta de beto');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('fotos', pruebas.id('a1') || '/hola.html') $$, '42501', null, 'ni subir otra cosa');
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('fotos', pruebas.foto('a1', 1)), ('fotos', pruebas.foto('a1', 2)) $$, 'sí a la suya');
select pruebas.soy('b2');
select is((select array_agg(name) from storage.objects), array[pruebas.foto('a1', 1)], 'beto ve la foto publicada, no la suelta');

-- ── Avisos ──
insert into likes (resena_id) select id from resenas;
insert into comentarios (resena_id, texto) select id, 'Coincido' from resenas;
insert into amistades (destinatario_id) values (pruebas.id('a1'));
select is((select count(*)::int from avisos), 0, 'beto no ve los avisos de ana');
select throws_ok($$ insert into avisos (para_id, tipo) values (pruebas.id('a1'), 'verificada') $$, '42501', null, 'nadie puede inventar avisos');
select pruebas.soy('a1');
select is((select array_agg(tipo order by tipo) from avisos_completos), array['comentario', 'like', 'pedido'], 'ana recibe los tres');
select is((select distinct usuario from avisos_completos), 'beto', 'y sabe de quién');
insert into likes (resena_id) select id from resenas;
select is((select count(*)::int from avisos), 3, 'su propio like no le avisa');
select throws_ok($$ update avisos set tipo = 'like' $$, '42501', null, 'solo puede marcarlos como leídos');
update avisos set leido_en = now();
update amistades set aceptada = true;
select pruebas.soy('b2');
select is((select tipo from avisos), 'amistad', 'beto se entera de que ana aceptó');
delete from likes where usuario_id = auth.uid();
insert into likes (resena_id) select id from resenas;
select pruebas.soy('a1');
select is((select count(*)::int from avisos where leido_en is null), 0, 'sacar y volver a dar like no avisa de nuevo');
select pruebas.soy('c3');
insert into comentarios (resena_id, texto) select id, 'Yo también' from resenas;
select pruebas.soy('b2');
select is((select count(*)::int from avisos where tipo = 'respuesta'), 1, 'beto se entera de que la charla siguió');

-- ── Amigos y perfiles ──
select is((select de_amigo from resenas_completas), true, 'para beto es la reseña de una amiga');
select is((select relacion || amigos from perfiles_completos where usuario = 'ana'), 'amigo1', 've la relación y cuántos amigos tiene');
select pruebas.soy('c3');
select is((select de_amigo from resenas_completas), false, 'para caro no');
select is((select relacion || amigos from perfiles_completos where usuario = 'ana'), 'nada1', 've cuántos, sin ser amiga');
insert into amistades (destinatario_id) values (pruebas.id('d4'));
select is((select relacion from perfiles_completos where usuario = 'dani'), 'enviada', 'pedido enviado');
select pruebas.soy('d4');
select is((select relacion from perfiles_completos where usuario = 'caro'), 'recibida', 'del otro lado, recibido');

-- ── Puntajes ──
select guardar_resena(pruebas.id('10'), 2.5, '', null, '{}');
select is((select promedio from puntajes), 3.5::float8, 'promedia 4,5 y 2,5');
select is((select histograma from puntajes), array[0,0,0,0,1,0,0,0,1,0], 'con su histograma');
insert into bloqueos (bloqueado_id) values (pruebas.id('a1'));
select is((select count(*)::int from resenas_completas), 1, 'dani bloquea a ana y deja de ver su reseña');
select is((select promedio from puntajes), 3.5::float8, 'pero el promedio no cambia');
select is((select usuario from mis_bloqueados()), 'ana', 'y puede encontrarla para desbloquearla');
delete from bloqueos;

-- ── Límites ──
select throws_ok($$ do $x$ begin for i in 1..31 loop
  insert into amistades (destinatario_id) values (pruebas.id('b2')); delete from amistades where destinatario_id = pruebas.id('b2');
end loop; end $x$ $$, 'BC429', null, 'pedir y cancelar amistad muchas veces tiene un tope');

-- ── Reportes y moderación ──
select pruebas.soy('b2');
select lives_ok($$ insert into reportes (tipo, objeto_id, motivo) select 'resena', id, 'spam' from resenas where autor_id = pruebas.id('a1') $$, 'beto reporta la reseña de ana');
select throws_ok($$ insert into reportes (tipo, objeto_id, motivo) select 'resena', id, 'spam' from resenas where autor_id = pruebas.id('a1') $$, '23505', null, 'una sola vez');
select throws_ok($$ insert into reportes (tipo, objeto_id, motivo) values ('resena', gen_random_uuid(), 'spam') $$, '42501', null, 'no se reporta algo que no existe');
select throws_ok('select * from reportes', '42501', null, 'los reportes no se leen');
select throws_ok('select * from panel_reportes()', '42501', null, 'beto no entra al panel');
select throws_ok('select * from panel_ocultos()', '42501', null, 'tampoco a lo oculto');
select throws_ok($$ select moderar('perfil', pruebas.id('a1'), true) $$, '42501', null, 'ni puede suspender');
select throws_ok($$ select descartar_reportes('perfil', pruebas.id('a1')) $$, '42501', null, 'ni descartar');
select throws_ok($$ select fusionar_heladerias(pruebas.id('10'), pruebas.id('20')) $$, '42501', null, 'ni fusionar');
select throws_ok($$ insert into privado.moderadores values (pruebas.id('b2')) $$, '42501', null, 'ni nombrarse moderador');

select pruebas.soy('f6');
select is((select cantidad || usuario from panel_reportes()), '1ana', 'moni ve el reporte');
select lives_ok($$ select moderar('resena', (select objeto_id from panel_reportes()), true) $$, 'y oculta la reseña');
select is((select count(*)::int from panel_reportes()), 0, 'el reporte queda resuelto');
select pruebas.soy('b2');
select is((select count(*)::int from resenas_completas where usuario = 'ana'), 0, 'beto ya no la ve');
select is((select promedio from puntajes), 2.5::float8, 'ni cuenta para el promedio');
select pruebas.soy('a1');
select is((select oculta from resenas_completas where usuario = 'ana'), true, 'ana la ve, marcada como oculta');
select is((select count(*)::int from avisos where tipo = 'moderacion'), 1, 'y recibió el aviso');
select pruebas.soy('f6');
select moderar('resena', (select objeto_id from panel_ocultos()), false);
select moderar('perfil', pruebas.id('a1'), true);
select pruebas.soy('a1');
select is((select count(*)::int from heladerias) + (select count(*)::int from resenas), 0, 'suspendida, ana no ve nada');
select throws_ok($$ insert into comentarios (resena_id, texto) values (gen_random_uuid(), 'hola') $$, '42501', null, 'ni puede escribir');
select pruebas.soy('b2');
select is((select count(*)::int from perfiles where usuario = 'ana'), 0, 'y nadie la ve a ella');
select pruebas.soy('f6');
select moderar('perfil', pruebas.id('a1'), false);

-- ── Fusionar repetidas ──
select pruebas.soy('d4'); select guardar_resena(pruebas.id('20'), 5, 'La nueva', null, '{}');
select pruebas.soy_admin(); update resenas set creada_en = now() + interval '1 minute' where texto = 'La nueva';
select pruebas.soy('f6');
select lives_ok($$ select fusionar_heladerias(pruebas.id('20'), pruebas.id('10')) $$, 'moni fusiona la repetida');
select is((select array_agg(puntaje order by puntaje) from resenas_completas), array[4.5, 5]::float8[], 'queda una por persona, la más nueva');

-- ── Borrar la cuenta ──
select pruebas.soy('a1');
select lives_ok('select borrar_mi_cuenta(false)', 'ana borra su cuenta y deja los textos');
select pruebas.soy('b2');
select is((select concat(autor_id, foto, texto) from resenas where puntaje = 4.5), 'Muy rica', 'queda el texto, sin autora ni foto');
select borrar_mi_cuenta(true);
select pruebas.soy('c3');
select is((select array_agg(texto) from comentarios), array['Yo también'], 'beto borra también sus textos, y solo los suyos');

select * from finish();
rollback;
