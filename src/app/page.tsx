import Link from "next/link";
import { redirect } from "next/navigation";
import { Cartel } from "@/componentes/cartel";
import { leerSesion } from "@/lib/sesion";
import { entrarConGoogle } from "./acciones";
import estilos from "./portada.module.css";

export default async function Portada({ searchParams }: PageProps<"/">) {
  const { id } = await leerSesion();
  if (id) redirect("/inicio");
  const { error, cuenta } = await searchParams;

  return (
    <main className={estilos.local}>
      <div className={estilos.vereda}>
        <h1 className={estilos.cartel}>
          <Cartel />
        </h1>
        <p className={estilos.bajada}>Reseñá las heladerías de la ciudad y mirá dónde toman helado tus amigos.</p>

        <form action={entrarConGoogle} className={estilos.puerta}>
          {error && (
            <p role="alert" className="error">
              No pudimos iniciar tu sesión. Probá de nuevo.
            </p>
          )}
          {cuenta === "borrada" && <p role="status">Borramos tu cuenta. ¡Gracias por pasar!</p>}
          <button className={estilos.google}>
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z" />
              <path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" />
              <path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z" />
              <path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" />
            </svg>
            Continuar con Google
          </button>
          <p className={estilos.nota}>
            Para mayores de 16. Tu nombre y tu email de Google no se muestran a nadie: elegís tu propio usuario.
          </p>
          <p className={estilos.nota}>
            Al entrar aceptás los <Link href="/terminos">términos de uso</Link> y la <Link href="/privacidad">política de privacidad</Link>.
          </p>
        </form>
      </div>
    </main>
  );
}
