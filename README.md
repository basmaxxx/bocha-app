# Bocha

Reseñas de heladerías de CABA con tus amigos. Next.js, TypeScript y Supabase.

## Arrancar

Hace falta Node 24 y Docker Desktop abierto.

1. `npm install`
2. Copiá `supabase/.env.example` como `supabase/.env` y completalo (ver "Conectar Google").
3. `npm run db:start` levanta la base local. La primera vez descarga bastante.
4. Copiá `.env.example` como `.env.local` y pegá la clave `PUBLISHABLE_KEY` que muestra `npm run db:claves`.
5. `npm run dev` y abrí http://localhost:3000 (con `localhost`, no `127.0.0.1`: la sesión queda atada a esa dirección).

El panel de la base local está en http://127.0.0.1:54323.

## Conectar Google

En https://console.cloud.google.com:

1. Creá un proyecto llamado Bocha.
2. En **Google Auth Platform**, completá la marca (nombre y email de contacto) y elegí público **Externo**.
3. Mientras esté en modo de prueba, agregá tu cuenta de Google en **Usuarios de prueba**.
4. En **Clientes**, creá uno de tipo **Aplicación web** con:
   - Origen autorizado: `http://localhost:3000`
   - URI de redireccionamiento: `http://127.0.0.1:54321/auth/v1/callback`
5. Pegá el ID y el secreto en `supabase/.env`.
6. Reiniciá la base: `npm run db:stop` y después `npm run db:start`.

`supabase/.env` y `.env.local` están fuera de git. El secreto no se comparte por chat ni por mail.

## Comandos

| Comando | Para qué |
|---|---|
| `npm run db:test` | Prueba los permisos haciéndose pasar por distintas personas. No toca tus datos: al final deshace todo |
| `npx supabase migration up` | Aplica las migraciones nuevas sin borrar la base local |
| `npm run db:reset` | Borra la base local y la recrea desde las migraciones |
| `npm run db:types` | Regenera los tipos después de cambiar tablas |
| `npm run typecheck` / `npm run lint` | Revisa el código |
| `node scripts/importar-osm.mjs` | Vuelve a generar las migraciones de barrios y heladerías con datos actuales de OpenStreetMap. Solo antes de publicar la base: después, los datos nuevos van en otra migración |

## Dónde está cada cosa

- `supabase/migrations/`: tablas y, aparte, quién puede ver y tocar cada una.
- `supabase/tests/`: pruebas de esos permisos. Toda tabla nueva necesita las suyas.
- `src/proxy.ts`: renueva la sesión y define qué puede cargar el navegador.
- `src/lib/sesion.ts`: `exigirPerfil()` protege las páginas internas.
- `src/lib/google.ts` y `src/app/foto-local/`: la foto de Google Maps, sin que la clave salga del servidor.
- `src/app/foto/`: entrega las fotos. No tienen dirección pública: la base decide quién ve cada una.
- `src/app/(app)/avisos/flujo/`: avisa en vivo. El navegador deja abierta una conexión con nuestro servidor, y el servidor escucha los cambios de la base.
- `src/app/(app)/moderacion/`: panel para revisar reportes.
- `src/lib/abrir-mapa.ts` y `src/lib/estilo-mapa.ts`: el mapa y sus colores.

## Mapa y datos

- Barrios y heladerías iniciales: colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL. La atribución tiene que quedar visible.
- Fondo del mapa: [OpenFreeMap](https://openfreemap.org). El navegador lo pide directo, así que ese servicio ve la IP de cada visitante; hay que decirlo en la política de privacidad.
- La base decide el barrio a partir del punto y rechaza lo que cae fuera de CABA.

## Fotos de Google Maps (opcional)

Mientras nadie de Bocha suba una, la ficha muestra la foto que el local tiene en Google Maps. Sin clave, la app funciona igual y queda el cartel de neón.

1. En Google Cloud, activá la facturación del proyecto y habilitá **Places API (New)**.
2. Antes de crear la clave, poné los topes en **Cuotas**, dentro de esa API:
   - pedidos de fotos (`GetPhotoMedia`) por día: **32**
   - búsquedas de texto (`SearchText`) por día: **160**

   Así el mes no pasa de lo gratuito: 1.000 fotos y 5.000 búsquedas. Un presupuesto solo avisa; la cuota corta.
3. Creá una clave de API restringida a Places API (New) y pegala en `GOOGLE_MAPS_API_KEY`: en `.env.local` y, para la versión publicada, en Vercel.

La base lleva además su propia cuenta y frena en 900 fotos por mes (`gastar_foto_de_google`).

Reglas de Google que el código respeta: no se guarda la foto, solo el identificador del lugar; se nombra a Google Maps y a quien la sacó; nunca va junto a nuestro mapa.

## Nombrar a quien modera

No se puede hacer desde la app, a propósito. En el editor SQL del panel de la base:

```sql
insert into privado.moderadores (usuario_id)
select id from perfiles where usuario = 'tu.usuario';
```

Después aparece "Panel de moderación" en "Editar perfil".

## Antes de abrir la beta

- Completar y hacer revisar los borradores de `/terminos` y `/privacidad`.
- Nombrar a alguien que modere.
- Revisar qué exige la licencia ODbL al mezclar datos de OpenStreetMap con los de los usuarios.
- Los avisos en vivo dejan una conexión abierta por pestaña: confirmar cuánto la mantiene el hosting. Si se corta, el navegador vuelve a conectarse solo.
