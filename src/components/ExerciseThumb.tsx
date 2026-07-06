import type { Categoria } from "@/lib/types";

// Compact SVG thumbnail per category - variants controlled by seed
export function ExerciseThumb({ categoria, seed = 0 }: { categoria: Categoria; seed?: number }) {
  const accent = seed % 2 === 0 ? "var(--aqua)" : "var(--aqua-soft)";
  const dot = seed % 3 === 0 ? "var(--coral)" : "var(--primary)";

  return (
    <svg viewBox="0 0 120 80" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <rect width="120" height="80" fill="color-mix(in oklab, var(--aqua-soft) 50%, var(--card))" />
      {/* Waves */}
      <path d={`M0 ${55 + (seed % 3)} Q 15 ${48} 30 ${55} T 60 ${55} T 90 ${55} T 120 ${55} V80 H0 Z`} fill={accent} opacity="0.55" />
      <path d={`M0 ${65} Q 15 ${60} 30 ${65} T 60 ${65} T 90 ${65} T 120 ${65} V80 H0 Z`} fill={accent} opacity="0.8" />
      <MiniFigure categoria={categoria} seed={seed} />
      {/* Little dots as bubbles */}
      <circle cx={12 + (seed % 4) * 5} cy={20 + (seed % 3) * 4} r="2" fill={dot} opacity="0.7" />
      <circle cx={100 - (seed % 3) * 6} cy={16 + (seed % 4) * 3} r="1.5" fill={dot} opacity="0.6" />
    </svg>
  );
}

function MiniFigure({ categoria, seed }: { categoria: Categoria; seed: number }) {
  const stroke = "var(--deep)";
  const s = { stroke, strokeWidth: 2.2, strokeLinecap: "round" as const, fill: "none" };
  const offset = (seed % 3) - 1;

  switch (categoria) {
    case "Calentamiento":
      return (
        <g transform={`translate(${offset * 4},0)`}>
          <circle cx="60" cy="26" r="6" fill={stroke} />
          <line x1="60" y1="32" x2="60" y2="55" {...s} />
          <line x1="60" y1="40" x2="50" y2={30 + seed} {...s} />
          <line x1="60" y1="40" x2="70" y2={30 + seed} {...s} />
        </g>
      );
    case "Cardio acuático":
      return (
        <g transform={`translate(${offset * 3},0)`}>
          <circle cx="60" cy="22" r="6" fill={stroke} />
          <line x1="60" y1="28" x2="60" y2="52" {...s} />
          <line x1="60" y1="36" x2={50 + (seed % 2) * 4} y2={45} {...s} />
          <line x1="60" y1="36" x2={70 - (seed % 2) * 4} y2={30} {...s} />
          <line x1="60" y1="52" x2={54} y2={64} {...s} />
          <line x1="60" y1="52" x2={66} y2={60} {...s} />
        </g>
      );
    case "Tonificación":
      return (
        <g>
          <circle cx="60" cy="22" r="6" fill={stroke} />
          <line x1="60" y1="28" x2="60" y2="52" {...s} />
          <line x1="60" y1="36" x2="48" y2={40 - seed} {...s} />
          <line x1="60" y1="36" x2="72" y2={40 - seed} {...s} />
          <rect x="42" y={36 - seed} width="10" height="6" rx="1.5" fill="var(--coral)" />
          <rect x="68" y={36 - seed} width="10" height="6" rx="1.5" fill="var(--coral)" />
        </g>
      );
    case "Natación":
      return (
        <g>
          <circle cx={38 + offset * 2} cy="46" r="5" fill={stroke} />
          <line x1="43" y1="46" x2="82" y2="48" {...s} />
          <line x1="65" y1="46" x2={75 + (seed % 3) * 2} y2={36 + (seed % 2) * 6} {...s} />
          <line x1="82" y1="48" x2="90" y2={42} {...s} />
          <line x1="82" y1="48" x2="90" y2={54} {...s} />
        </g>
      );
    case "Estiramiento/Enfriamiento":
      return (
        <g>
          <circle cx="60" cy="24" r="6" fill={stroke} />
          <line x1="60" y1="30" x2="60" y2="52" {...s} />
          <line x1="60" y1="36" x2="48" y2={22 - (seed % 2) * 2} {...s} />
          <line x1="60" y1="36" x2="72" y2={22 - (seed % 2) * 2} {...s} />
        </g>
      );
  }
}
