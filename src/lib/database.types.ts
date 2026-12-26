
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "amistades": {
                  Row: {
                    "aceptada": boolean,"creada_en": string,"destinatario_id": string,"solicitante_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "aceptada"?: boolean,"creada_en"?: string,"destinatario_id": string,"solicitante_id"?: string
                  }
                  Update: {
                    "aceptada"?: boolean,"creada_en"?: string,"destinatario_id"?: string,"solicitante_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "amistades_destinatario_id_fkey"
      columns: ["destinatario_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "amistades_destinatario_id_fkey"
      columns: ["destinatario_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "amistades_solicitante_id_fkey"
      columns: ["solicitante_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "amistades_solicitante_id_fkey"
      columns: ["solicitante_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    }
                  ]
                },"avisos": {
                  Row: {
                    "comentario_id": string | null,"creado_en": string,"de_id": string | null,"heladeria_id": string | null,"id": string,"leido_en": string | null,"para_id": string,"resena_id": string | null,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "comentario_id"?: string | null,"creado_en"?: string,"de_id"?: string | null,"heladeria_id"?: string | null,"id"?: string,"leido_en"?: string | null,"para_id": string,"resena_id"?: string | null,"tipo": string
                  }
                  Update: {
                    "comentario_id"?: string | null,"creado_en"?: string,"de_id"?: string | null,"heladeria_id"?: string | null,"id"?: string,"leido_en"?: string | null,"para_id"?: string,"resena_id"?: string | null,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "avisos_comentario_id_fkey"
      columns: ["comentario_id"]
isOneToOne: false
      referencedRelation: "comentarios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_de_id_fkey"
      columns: ["de_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_de_id_fkey"
      columns: ["de_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_para_id_fkey"
      columns: ["para_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_para_id_fkey"
      columns: ["para_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "portadas"
      referencedColumns: ["resena_id"]
    },{
      foreignKeyName: "avisos_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas_completas"
      referencedColumns: ["id"]
    }
                  ]
                },"barrios": {
                  Row: {
                    "limite": unknown,"nombre": string
                  }
                  ComputedFields: never
                  Insert: {
                    "limite": unknown,"nombre": string
                  }
                  Update: {
                    "limite"?: unknown,"nombre"?: string
                  }
                  Relationships: [
                    
                  ]
                },"bloqueos": {
                  Row: {
                    "bloqueado_id": string,"bloqueador_id": string,"creado_en": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bloqueado_id": string,"bloqueador_id"?: string,"creado_en"?: string
                  }
                  Update: {
                    "bloqueado_id"?: string,"bloqueador_id"?: string,"creado_en"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bloqueos_bloqueado_id_fkey"
      columns: ["bloqueado_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bloqueos_bloqueado_id_fkey"
      columns: ["bloqueado_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bloqueos_bloqueador_id_fkey"
      columns: ["bloqueador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bloqueos_bloqueador_id_fkey"
      columns: ["bloqueador_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    }
                  ]
                },"comentarios": {
                  Row: {
                    "autor_id": string | null,"creado_en": string,"id": string,"oculto_en": string | null,"resena_id": string,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"creado_en"?: string,"id"?: string,"oculto_en"?: string | null,"resena_id": string,"texto": string
                  }
                  Update: {
                    "autor_id"?: string | null,"creado_en"?: string,"id"?: string,"oculto_en"?: string | null,"resena_id"?: string,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "comentarios_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "comentarios_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "comentarios_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "portadas"
      referencedColumns: ["resena_id"]
    },{
      foreignKeyName: "comentarios_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "comentarios_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas_completas"
      referencedColumns: ["id"]
    }
                  ]
                },"confirmaciones": {
                  Row: {
                    "creada_en": string,"heladeria_id": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creada_en"?: string,"heladeria_id": string,"usuario_id"?: string
                  }
                  Update: {
                    "creada_en"?: string,"heladeria_id"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "confirmaciones_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "confirmaciones_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "confirmaciones_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    }
                  ]
                },"favoritas": {
                  Row: {
                    "heladeria_id": string,"posicion": number,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "heladeria_id": string,"posicion": number,"usuario_id"?: string
                  }
                  Update: {
                    "heladeria_id"?: string,"posicion"?: number,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "favoritas_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favoritas_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favoritas_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    }
                  ]
                },"heladerias": {
                  Row: {
                    "barrio": string,"creada_en": string,"creada_por": string | null,"direccion": string | null,"id": string,"lat": number,"lng": number,"nombre": string,"oculta_en": string | null,"osm_id": string | null,"ubicacion": unknown,"verificada_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "barrio"?: string,"creada_en"?: string,"creada_por"?: string | null,"direccion"?: string | null,"id"?: string,"lat": number,"lng": number,"nombre": string,"oculta_en"?: string | null,"osm_id"?: string | null,"ubicacion"?: never,"verificada_en"?: string | null
                  }
                  Update: {
                    "barrio"?: string,"creada_en"?: string,"creada_por"?: string | null,"direccion"?: string | null,"id"?: string,"lat"?: number,"lng"?: number,"nombre"?: string,"oculta_en"?: string | null,"osm_id"?: string | null,"ubicacion"?: never,"verificada_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "heladerias_barrio"
      columns: ["barrio"]
isOneToOne: false
      referencedRelation: "barrios"
      referencedColumns: ["nombre"]
    },{
      foreignKeyName: "heladerias_creada_por_fkey"
      columns: ["creada_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "heladerias_creada_por_fkey"
      columns: ["creada_por"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    }
                  ]
                },"likes": {
                  Row: {
                    "creado_en": string,"resena_id": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"resena_id": string,"usuario_id"?: string
                  }
                  Update: {
                    "creado_en"?: string,"resena_id"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "likes_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "portadas"
      referencedColumns: ["resena_id"]
    },{
      foreignKeyName: "likes_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "likes_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas_completas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "likes_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "likes_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "bio": string,"confirmo_16": boolean,"creado_en": string,"foto": string | null,"gusto": string,"id": string,"suspendido_en": string | null,"usuario": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bio"?: string,"confirmo_16": boolean,"creado_en"?: string,"foto"?: string | null,"gusto"?: string,"id": string,"suspendido_en"?: string | null,"usuario": string
                  }
                  Update: {
                    "bio"?: string,"confirmo_16"?: boolean,"creado_en"?: string,"foto"?: string | null,"gusto"?: string,"id"?: string,"suspendido_en"?: string | null,"usuario"?: string
                  }
                  Relationships: [
                    
                  ]
                },"quiero_ir": {
                  Row: {
                    "creado_en": string,"heladeria_id": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"heladeria_id": string,"usuario_id"?: string
                  }
                  Update: {
                    "creado_en"?: string,"heladeria_id"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "quiero_ir_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quiero_ir_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quiero_ir_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    }
                  ]
                },"reportes": {
                  Row: {
                    "autor_id": string | null,"creado_en": string,"decision": string | null,"detalle": string,"id": string,"motivo": string,"objeto_id": string,"resuelto_en": string | null,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"creado_en"?: string,"decision"?: string | null,"detalle"?: string,"id"?: string,"motivo": string,"objeto_id": string,"resuelto_en"?: string | null,"tipo": string
                  }
                  Update: {
                    "autor_id"?: string | null,"creado_en"?: string,"decision"?: string | null,"detalle"?: string,"id"?: string,"motivo"?: string,"objeto_id"?: string,"resuelto_en"?: string | null,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reportes_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reportes_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    }
                  ]
                },"resena_sabores": {
                  Row: {
                    "resena_id": string,"sabor_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "resena_id": string,"sabor_id": number
                  }
                  Update: {
                    "resena_id"?: string,"sabor_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "resena_sabores_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "portadas"
      referencedColumns: ["resena_id"]
    },{
      foreignKeyName: "resena_sabores_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resena_sabores_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas_completas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resena_sabores_sabor_id_fkey"
      columns: ["sabor_id"]
isOneToOne: false
      referencedRelation: "sabores"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resena_sabores_sabor_id_fkey"
      columns: ["sabor_id"]
isOneToOne: false
      referencedRelation: "sabores_por_heladeria"
      referencedColumns: ["sabor_id"]
    }
                  ]
                },"resenas": {
                  Row: {
                    "autor_id": string | null,"creada_en": string,"editada_en": string | null,"foto": string | null,"heladeria_id": string,"id": string,"oculta_en": string | null,"puntaje": number,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"creada_en"?: string,"editada_en"?: string | null,"foto"?: string | null,"heladeria_id": string,"id"?: string,"oculta_en"?: string | null,"puntaje": number,"texto"?: string
                  }
                  Update: {
                    "autor_id"?: string | null,"creada_en"?: string,"editada_en"?: string | null,"foto"?: string | null,"heladeria_id"?: string,"id"?: string,"oculta_en"?: string | null,"puntaje"?: number,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "resenas_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resenas_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resenas_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    }
                  ]
                },"sabores": {
                  Row: {
                    "color": string,"id": number,"nombre": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color": string,"id"?: never,"nombre": string
                  }
                  Update: {
                    "color"?: string,"id"?: never,"nombre"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "avisos_completos": {
                  Row: {
                    "comentario_id": string | null,"creado_en": string,"foto": string | null,"gusto": string | null,"heladeria": string | null,"heladeria_id": string | null,"id": string,"leido": boolean | null,"resena_id": string | null,"tipo": string,"usuario": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "avisos_comentario_id_fkey"
      columns: ["comentario_id"]
isOneToOne: false
      referencedRelation: "comentarios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "portadas"
      referencedColumns: ["resena_id"]
    },{
      foreignKeyName: "avisos_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "avisos_resena_id_fkey"
      columns: ["resena_id"]
isOneToOne: false
      referencedRelation: "resenas_completas"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles_completos": {
                  Row: {
                    "amigos": number | null,"bio": string,"foto": string | null,"gusto": string,"id": string,"relacion": string | null,"resenas": number | null,"usuario": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"portadas": {
                  Row: {
                    "foto": string | null,"heladeria_id": string,"resena_id": string,"usuario": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "resenas_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    }
                  ]
                },"puntajes": {
                  Row: {
                    "ajustado": number | null,"cantidad": number,"heladeria_id": string,"histograma": (number)[] | null,"promedio": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "resenas_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    }
                  ]
                },"resenas_completas": {
                  Row: {
                    "autor_id": string | null,"barrio": string,"comentarios": number | null,"creada_en": string,"de_amigo": boolean,"editada_en": string | null,"foto": string | null,"foto_autor": string | null,"gusto": string | null,"heladeria": string,"heladeria_id": string,"id": string,"likes": number | null,"me_gusta": boolean | null,"oculta": boolean | null,"puntaje": number,"sabores": NonNullable<Json>,"texto": string,"usuario": string | null,"verificada": boolean | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "heladerias_barrio"
      columns: ["barrio"]
isOneToOne: false
      referencedRelation: "barrios"
      referencedColumns: ["nombre"]
    },{
      foreignKeyName: "resenas_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resenas_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles_completos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resenas_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    }
                  ]
                },"sabores_por_heladeria": {
                  Row: {
                    "color": string,"heladeria_id": string,"nombre": string,"sabor_id": number,"veces": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "resenas_heladeria_id_fkey"
      columns: ["heladeria_id"]
isOneToOne: false
      referencedRelation: "heladerias"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "borrar_mi_cuenta":
{ Args: { "borrar_textos": boolean }; Returns: undefined
                           },
"descartar_reportes":
{ Args: { "cual": string,"que": string }; Returns: undefined
                           },
"fusionar_heladerias":
{ Args: { "correcta": string,"repetida": string }; Returns: undefined
                           },
"gastar_foto_de_google":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"guardar_resena":
{ Args: { "comentario": string,"gustos": (number)[],"heladeria": string,"nota": number,"ruta_foto": string }; Returns: string
                           },
"heladerias_parecidas":
{ Args: { "lat": number,"lng": number,"nombre": string }; Returns: {
              "barrio": string,"direccion": string,"id": string,"metros": number,"nombre_existente": string
            }[]
                           },
"mis_bloqueados":
{ Args: Record<PropertyKey, never>; Returns: {
              "id": string,"usuario": string
            }[]
                           },
"moderar":
{ Args: { "cual": string,"ocultar": boolean,"que": string }; Returns: undefined
                           },
"panel_ocultos":
{ Args: Record<PropertyKey, never>; Returns: {
              "heladeria": string,"objeto_id": string,"oculto_en": string,"resena_id": string,"texto": string,"tipo": string,"usuario": string
            }[]
                           },
"panel_reportes":
{ Args: Record<PropertyKey, never>; Returns: {
              "cantidad": number,"desde": string,"detalles": (string)[],"foto": string,"heladeria": string,"motivos": (string)[],"objeto_id": string,"oculto": boolean,"resena_id": string,"texto": string,"tipo": string,"usuario": string
            }[]
                           },
"soy_moderador":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
