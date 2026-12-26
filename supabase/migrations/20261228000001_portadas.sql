-- La cara de cada heladería: la foto de la reseña con más likes.

create index resenas_con_foto on public.resenas (heladeria_id) where foto is not null;

-- "security_invoker": se aplican las reglas de quien mira. Si bloqueaste a alguien,
-- su foto no es portada para vos, y aparece la siguiente.
create view public.portadas with (security_invoker = true) as
select distinct on (r.heladeria_id) r.heladeria_id, r.id as resena_id, r.foto, p.usuario
from public.resenas r
left join public.perfiles p on p.id = r.autor_id
where r.foto is not null
  -- Quien la escribió sigue viendo su reseña oculta, pero no como portada.
  and r.oculta_en is null
order by r.heladeria_id,
  (select count(*) from public.likes l where l.resena_id = r.id) desc,
  r.creada_en desc, r.id;

revoke all on public.portadas from anon, authenticated;
grant select on public.portadas to authenticated;
