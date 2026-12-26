-- Tope propio para las fotos de Google: las primeras 1.000 de cada mes son gratis.
-- Es el segundo candado. El primero es la cuota diaria que se pone en Google Cloud.

create table privado.consumo (
  servicio text not null,
  mes date not null,
  cantidad integer not null default 0,
  primary key (servicio, mes)
);
alter table privado.consumo enable row level security;
revoke all on privado.consumo from public, anon, authenticated;

/** Anota un pedido y dice si se puede hacer. Pasa por acá antes de cada foto. */
create function public.gastar_foto_de_google() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  van integer;
begin
  if not privado.tengo_perfil() then return false; end if;

  -- Por persona: que una sola no se gaste las de todas.
  insert into privado.actividad as a (usuario_id, accion, hora, cantidad)
  values (auth.uid(), 'foto_google', date_trunc('hour', now()), 1)
  on conflict (usuario_id, accion) do update
    set cantidad = case when a.hora = excluded.hora then a.cantidad + 1 else 1 end, hora = excluded.hora
  returning cantidad into van;
  if van > 40 then return false; end if;

  -- El "where" y la suma van en la misma sentencia: dos pedidos a la vez no pueden pasarse.
  -- Google cuenta los meses con la hora del Pacífico.
  insert into privado.consumo as c (servicio, mes, cantidad)
  values ('foto_google', date_trunc('month', now() at time zone 'America/Los_Angeles')::date, 1)
  on conflict (servicio, mes) do update set cantidad = c.cantidad + 1 where c.cantidad < 900;
  return found;
end $$;
revoke all on function public.gastar_foto_de_google() from public, anon;
grant execute on function public.gastar_foto_de_google() to authenticated;
