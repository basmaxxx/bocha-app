import { z } from "zod";

export const GUSTOS = [
  { id: "sambayon", nombre: "Sambayón" },
  { id: "dulce-de-leche", nombre: "Dulce de leche" },
  { id: "pistacho", nombre: "Pistacho" },
  { id: "limon", nombre: "Limón" },
  { id: "crema-del-cielo", nombre: "Crema del cielo" },
  { id: "frutilla", nombre: "Frutilla" },
] as const;

const ids = GUSTOS.map((g) => g.id);

// Estas reglas dan mensajes claros. Las que mandan son las de la base,
// que se cumplen aunque alguien esquive este formulario.
export const esquemaPerfil = z.object({
  usuario: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => v.replace(/^@/, ""))
    .pipe(
      z
        .string()
        .min(3, "Usá al menos 3 caracteres.")
        .max(20, "Usá 20 caracteres como máximo.")
        .regex(/^[a-z0-9._]+$/, "Solo letras sin acento, números, puntos y guiones bajos.")
        .regex(/^[a-z0-9]+(?:[._][a-z0-9]+)*$/, "Los puntos y guiones bajos van de a uno y en el medio."),
    ),
  gusto: z.enum(ids, "Elegí un gusto."),
  confirmo16: z.literal("si", "Necesitás tener 16 años o más para usar Bocha."),
});
