import { Flame, Waves, Dumbbell, Fish, Snowflake, Sparkles } from "lucide-react";
import type { Categoria, Ejercicio, Equipo, GrupoMuscular } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * ExerciseThumbnail
 * ------------------------------------------------------------------
 * Sistema ligero de miniaturas SVG 100% open source, sin dependencias
 * externas. Cada ejercicio recibe un thumbnail determinístico a partir
 * de su id / nombre / campos opcionales (thumbnailSeed, thumbnailStyle,
 * thumbnailIcon, thumbnailColorKey).
 *
 * Cómo cambiar el estilo global después:
 *  - Ajusta la paleta en COLOR_BY_GRUPO / STYLE_VARIANTS.
 *  - Agrega o cambia iconos por categoría en CATEGORY_ICON.
 *  - Agrega nuevos "estilos" (waves / bubbles / grid / rings) en renderPattern.
 *  - Para forzar el look de un ejercicio, setea sus campos opcionales
 *    thumbnailSeed / thumbnailStyle / thumbnailIcon / thumbnailColorKey
 *    en src/lib/exercises.ts.
 */

type ThumbStyle = "waves" | "bubbles" | "grid" | "rings";

const COLOR_BY_GRUPO: Record<GrupoMuscular, { from: string; to: string; ink: string }> = {
  Piernas: { from: "#7DD3FC", to: "#0891B2", ink: "#0C4A6E" },
  Brazos: { from: "#FDA4AF", to: "#FB7185", ink: "#7F1D1D" },
  Core: { from: "#FCD34D", to: "#F59E0B", ink: "#78350F" },
  Espalda: { from: "#A5B4FC", to: "#6366F1", ink: "#312E81" },
  "Pecho/Hombro": { from: "#6EE7B7", to: "#10B981", ink: "#064E3B" },
  "Cuerpo completo": { from: "#C4B5FD", to: "#8B5CF6", ink: "#4C1D95" },
};

const CATEGORY_ICON: Record<Categoria, React.ComponentType<{ className?: string }>> = {
  Calentamiento: Flame,
  "Cardio acuático": Sparkles,
  Tonificación: Dumbbell,
  Natación: Fish,
  "Estiramiento/Enfriamiento": Snowflake,
};

const STYLE_VARIANTS: ThumbStyle[] = ["waves", "bubbles", "grid", "rings"];

// Hash determinístico simple (djb2) → número entero positivo
function hash(str: string): number {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function pickStyle(seed: number, override?: ThumbStyle): ThumbStyle {
  if (override) return override;
  return STYLE_VARIANTS[seed % STYLE_VARIANTS.length];
}

function pickColor(grupo: GrupoMuscular, override?: GrupoMuscular) {
  return COLOR_BY_GRUPO[override ?? grupo];
}

const EQUIPO_EMOJI: Record<Equipo, string> = {
  Ninguno: "",
  "Mancuernas acuáticas": "🏋️",
  "Popote acuático": "🥢",
  Tabla: "🪵",
  Pared: "🧱",
  Pelota: "⚽",
  Aro: "⭕",
  Escalón: "🪜",
  Flotador: "🛟",
};

export interface ExerciseThumbnailProps {
  ejercicio: Ejercicio;
  className?: string;
  showEquipo?: boolean;
}

export function ExerciseThumbnail({ ejercicio, className, showEquipo = true }: ExerciseThumbnailProps) {
  const seedBase = ejercicio.thumbnailSeed ?? hash(ejercicio.id || ejercicio.nombre);
  const style = pickStyle(seedBase, ejercicio.thumbnailStyle as ThumbStyle | undefined);
  const colors = pickColor(ejercicio.grupoMuscular, ejercicio.thumbnailColorKey as GrupoMuscular | undefined);
  const Icon = CATEGORY_ICON[ejercicio.categoria];

  const gradId = `g-${seedBase}`;

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <svg viewBox="0 0 120 80" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colors.from} />
            <stop offset="100%" stopColor={colors.to} />
          </linearGradient>
        </defs>
        <rect width="120" height="80" fill={`url(#${gradId})`} />
        {renderPattern(style, seedBase, colors.ink)}
        {renderAvatar(seedBase, colors.ink)}
      </svg>

      {/* Category icon badge (top-left) */}
      <span
        className="absolute left-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm ring-1 ring-black/5"
        aria-hidden
      >
        <Icon className="h-3.5 w-3.5" />
      </span>

      {/* Equipment indicator (bottom-right) */}
      {showEquipo && ejercicio.equipo !== "Ninguno" && (
        <span
          className="absolute bottom-1.5 right-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-background/90 px-1.5 text-[11px] shadow-sm ring-1 ring-black/5"
          title={ejercicio.equipo}
          aria-label={ejercicio.equipo}
        >
          {EQUIPO_EMOJI[ejercicio.equipo] || "🎒"}
        </span>
      )}
    </div>
  );
}

/* -------------------------- SVG helpers -------------------------- */

function renderPattern(style: ThumbStyle, seed: number, ink: string) {
  const o = (seed % 5) - 2;
  switch (style) {
    case "waves":
      return (
        <g fill={ink} opacity="0.18">
          <path d={`M0 ${55 + o} Q 20 ${48 + o} 40 ${55 + o} T 80 ${55 + o} T 120 ${55 + o} V80 H0 Z`} />
          <path d={`M0 ${66} Q 20 ${60} 40 ${66} T 80 ${66} T 120 ${66} V80 H0 Z`} opacity="0.7" />
        </g>
      );
    case "bubbles":
      return (
        <g fill="white" opacity="0.35">
          {Array.from({ length: 8 }).map((_, i) => {
            const cx = ((seed * (i + 3)) % 120);
            const cy = ((seed * (i + 5)) % 70) + 5;
            const r = ((seed + i * 7) % 5) + 2;
            return <circle key={i} cx={cx} cy={cy} r={r} />;
          })}
        </g>
      );
    case "grid":
      return (
        <g stroke={ink} strokeWidth="0.5" opacity="0.2">
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 14} x2="120" y2={i * 14} />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 15} y1="0" x2={i * 15} y2="80" />
          ))}
        </g>
      );
    case "rings":
      return (
        <g fill="none" stroke="white" strokeWidth="1" opacity="0.35">
          <circle cx={30 + o} cy={30} r="18" />
          <circle cx={90 - o} cy={50} r="24" />
          <circle cx={60} cy={20} r="10" />
        </g>
      );
  }
}

function renderAvatar(seed: number, ink: string) {
  // Figura mínima determinística: cabeza + torso + brazos, con leves variaciones.
  const dx = (seed % 7) - 3;
  const dy = (seed % 3);
  const armUp = seed % 2 === 0;
  const s = { stroke: ink, strokeWidth: 2.4, strokeLinecap: "round" as const, fill: "none" };
  return (
    <g transform={`translate(${dx},${dy})`}>
      <circle cx="60" cy="30" r="6" fill={ink} />
      <line x1="60" y1="36" x2="60" y2="58" {...s} />
      {armUp ? (
        <>
          <line x1="60" y1="42" x2="48" y2="30" {...s} />
          <line x1="60" y1="42" x2="72" y2="30" {...s} />
        </>
      ) : (
        <>
          <line x1="60" y1="42" x2="48" y2="50" {...s} />
          <line x1="60" y1="42" x2="72" y2="50" {...s} />
        </>
      )}
      <line x1="60" y1="58" x2="54" y2="68" {...s} />
      <line x1="60" y1="58" x2="66" y2="66" {...s} />
      {/* Waves under feet */}
      <g stroke="white" strokeWidth="1.2" fill="none" opacity="0.7">
        <path d="M40 72 Q 50 68 60 72 T 80 72" />
      </g>
    </g>
  );
}

// Small circular avatar used in dense lists (planeador/sesiones).
export function ExerciseAvatar({ ejercicio, className }: { ejercicio: Ejercicio; className?: string }) {
  return (
    <div className={cn("relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-black/5", className)}>
      <ExerciseThumbnail ejercicio={ejercicio} showEquipo={false} />
    </div>
  );
}

// Re-export the icon map in case other components want to reuse it.
export { CATEGORY_ICON, COLOR_BY_GRUPO, EQUIPO_EMOJI, Waves as _WavesIcon };
