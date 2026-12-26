// No usa next/image: su servidor pediría la foto sin la sesión, y agrega un
// atributo "style" que la política de contenido bloquea.
export function Foto({ ruta, alt, className }: { ruta: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/foto/${ruta}`} alt={alt} className={className} loading="lazy" decoding="async" />;
}
