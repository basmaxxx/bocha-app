export const TIPOS = ["resena", "comentario", "perfil", "heladeria"] as const;
export type TipoReporte = (typeof TIPOS)[number];

export const MOTIVOS: Record<string, { nombre: string; para: TipoReporte[] }> = {
  agresion: { nombre: "Agrede, acosa o discrimina", para: ["resena", "comentario", "perfil"] },
  privacidad: { nombre: "Muestra datos o fotos privadas", para: ["resena", "comentario", "perfil"] },
  spam: { nombre: "Es publicidad o spam", para: ["resena", "comentario", "perfil"] },
  falso: { nombre: "Es falso", para: ["resena", "perfil", "heladeria"] },
  cerrada: { nombre: "Cerró o no existe", para: ["heladeria"] },
  duplicada: { nombre: "Está repetida", para: ["heladeria"] },
  otro: { nombre: "Otra cosa", para: ["resena", "comentario", "perfil", "heladeria"] },
};
