/** Sin acentos ni mayúsculas, para comparar lo que se busca con lo que hay. */
export const comparable = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
