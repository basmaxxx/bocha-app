// No usa next/image: su servidor pediría la foto sin la sesión, y agrega un
// atributo "style" que la política de contenido bloquea.
type Props = {
  ruta: string;
  alt: string;
  className?: string;
  /** Una copia chica, para listas y avatares: pesa unas veinte veces menos. */
  mini?: boolean;
  /** Se ve apenas abre la pantalla: que no espere a las demás. */
  primera?: boolean;
};

export function Foto({ ruta, alt, className, mini, primera }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/foto/${ruta}${mini ? "?mini" : ""}`} alt={alt} className={className} loading={primera ? "eager" : "lazy"} fetchPriority={primera ? "high" : undefined} decoding="async" />;
}
