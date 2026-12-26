-- El tope de fotos de Google. Todo se deshace al final.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

delete from privado.consumo;
create function pg_temp.soy(quien uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'authenticated', 'sub', quien)::text, true);
end $$;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'google-a@prueba.test'), ('00000000-0000-0000-0000-0000000000b2', 'google-b@prueba.test');
insert into perfiles (id, usuario, confirmo_16) values ('00000000-0000-0000-0000-0000000000a1', 'ana.google', true);

select ok(not has_function_privilege('anon', 'public.gastar_foto_de_google()', 'execute'), 'sin cuenta no se puede gastar');
select ok(not has_table_privilege('authenticated', 'privado.consumo', 'select, insert, update, delete'), 'la cuenta no se toca a mano');

select pg_temp.soy('00000000-0000-0000-0000-0000000000b2');
select is(gastar_foto_de_google(), false, 'sin perfil no se gasta');
select is((select count(*)::int from privado.consumo), 0, 'y no se anota nada');

select pg_temp.soy('00000000-0000-0000-0000-0000000000a1');
select is(gastar_foto_de_google(), true, 'con perfil, sí');
update privado.consumo set cantidad = 899;
select is(gastar_foto_de_google(), true, 'la número 900 entra');
select is(gastar_foto_de_google(), false, 'la 901 no');
select is((select cantidad from privado.consumo), 900, 'y la cuenta se queda en 900');

update privado.consumo set cantidad = 0;
update privado.actividad set cantidad = 40 where accion = 'foto_google';
select is(gastar_foto_de_google(), false, 'una persona no puede pedir más de 40 por hora');

select * from finish();
rollback;
