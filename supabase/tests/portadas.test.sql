-- La portada de cada heladería. Todo se deshace al final.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

delete from resenas;
delete from heladerias;
create schema pruebas;
grant usage on schema pruebas to anon, authenticated;
create function pruebas.id(quien text) returns uuid language sql immutable as $$ select ('00000000-0000-0000-0000-0000000000' || quien)::uuid $$;
create function pruebas.soy(quien text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'authenticated', 'sub', pruebas.id(quien))::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function pruebas.soy_admin() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'postgres', true);
end $$;
create function pruebas.foto(quien text) returns text language sql immutable as $$
  select pruebas.id(quien) || '/00000000-0000-0000-0000-000000000001.webp' $$;

insert into auth.users (id, email) select pruebas.id(x), 'portada-' || x || '@prueba.test' from unnest(array['a1', 'b2', 'c3', 'd4']) x;
insert into perfiles (id, usuario, confirmo_16) values
  (pruebas.id('a1'), 'ana.portada', true), (pruebas.id('b2'), 'beto.portada', true),
  (pruebas.id('c3'), 'caro.portada', true), (pruebas.id('d4'), 'dani.portada', true);
insert into heladerias (id, nombre, direccion, lat, lng) values
  (pruebas.id('10'), 'La Veredita', 'Calle 123', -34.63, -58.42),
  (pruebas.id('20'), 'Don Anselmo', 'Calle 500', -34.60, -58.42);

select pruebas.soy('c3'); select guardar_resena(pruebas.id('10'), 5, 'Sin foto', null, '{}');
select is((select count(*)::int from portadas), 0, 'sin fotos no hay portada');

select pruebas.soy('a1'); select guardar_resena(pruebas.id('10'), 4, 'De ana', pruebas.foto('a1'), '{}');
select pruebas.soy('b2'); select guardar_resena(pruebas.id('10'), 3, 'De beto', pruebas.foto('b2'), '{}');
select pruebas.soy_admin(); update resenas set creada_en = now() + interval '1 minute' where texto = 'De beto';

select pruebas.soy('c3');
select is((select usuario from portadas), 'beto.portada', 'a igual cantidad de likes gana la más nueva');
insert into likes (resena_id) select id from resenas where texto = 'De ana';
select results_eq('select usuario, foto from portadas', $$ values ('ana.portada', pruebas.foto('a1')) $$, 'con un like más pasa a ser la de ana');
insert into likes (resena_id) select id from resenas where texto = 'Sin foto';
select is((select count(*)::int from portadas), 1, 'una sola por heladería, y la otra sigue sin ninguna');

insert into bloqueos (bloqueado_id) values (pruebas.id('a1'));
select is((select usuario from portadas), 'beto.portada', 'caro bloqueó a ana: ve la siguiente');
select pruebas.soy('d4');
select is((select usuario from portadas), 'ana.portada', 'para dani no cambia nada');

select pruebas.soy_admin(); update resenas set oculta_en = now() where texto = 'De ana';
select pruebas.soy('d4');
select is((select usuario from portadas), 'beto.portada', 'una reseña oculta deja de ser portada');
select pruebas.soy('a1');
select is((select usuario from portadas), 'beto.portada', 'tampoco para quien la escribió');

select pruebas.soy_admin(); update perfiles set suspendido_en = now() where id = pruebas.id('b2');
select pruebas.soy('d4');
select is((select count(*)::int from portadas), 0, 'ni la de una cuenta suspendida');

select ok(not has_table_privilege('authenticated', 'public.portadas', 'INSERT, UPDATE, DELETE, TRUNCATE'), 'es solo de lectura');
select pruebas.soy_admin(); set local role anon;
select throws_ok('select * from portadas', '42501', null, 'sin sesión no se ve');

select * from finish();
rollback;
