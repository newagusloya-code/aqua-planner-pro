export type Categoria =
  | "Calentamiento"
  | "Cardio acuático"
  | "Tonificación"
  | "Natación"
  | "Estiramiento/Enfriamiento";

export type GrupoMuscular =
  | "Piernas"
  | "Brazos"
  | "Core"
  | "Espalda"
  | "Pecho/Hombro"
  | "Cuerpo completo";

export type Equipo =
  | "Ninguno"
  | "Mancuernas acuáticas"
  | "Popote acuático"
  | "Tabla"
  | "Pared"
  | "Pelota"
  | "Aro"
  | "Escalón"
  | "Flotador";

export type MovimientoTipo = "movilidad" | "cardio" | "fuerza" | "nado" | "estiramiento";

export interface Ejercicio {
  id: string;
  nombre: string;
  categoria: Categoria;
  grupoMuscular: GrupoMuscular;
  duracionSeg: number;
  equipo: Equipo;
  descripcionCorta: string;
  indicacionesBase: string;
  indicacionesPersonalizadas?: string;
  precauciones: string;
  thumbnailTipo: string;
  movimientoTipo: MovimientoTipo;
  // Opcionales: personalización de miniatura (ver ExerciseThumbnail.tsx)
  thumbnailSeed?: number;
  thumbnailStyle?: "waves" | "bubbles" | "grid" | "rings";
  thumbnailIcon?: string;
  thumbnailColorKey?: GrupoMuscular;
}

export interface EjercicioSesion extends Ejercicio {
  slotId: string;
  indicacionesPersonalizadas: string;
}

export interface Sesion {
  id: string;
  nombre: string;
  objetivoMin: number;
  ejercicios: EjercicioSesion[];
  creadaEn: number;
}

export const CATEGORIA_ABBR: Record<Categoria, string> = {
  Calentamiento: "Calent.",
  "Cardio acuático": "Cardio",
  Tonificación: "Tono Musc.",
  Natación: "Natacion",
  "Estiramiento/Enfriamiento": "Enfriar",
};

export const GRUPO_ABBR: Record<GrupoMuscular, string> = {
  Piernas: "Pierna",
  Brazos: "Brazo",
  Core: "Core",
  Espalda: "Esp.",
  "Pecho/Hombro": "P/H",
  "Cuerpo completo": "Full",
};

export const EQUIPO_ABBR: Record<Equipo, string> = {
  Ninguno: "Libre",
  "Mancuernas acuáticas": "Pesas",
  "Popote acuático": "Popote",
  Tabla: "Tabla",
  Pared: "Pared",
  Pelota: "Pelota",
  Aro: "Aro",
  Escalón: "Escalón",
  Flotador: "Flot.",
};
