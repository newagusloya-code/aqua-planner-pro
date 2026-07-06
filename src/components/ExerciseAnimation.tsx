import { useEffect, useState } from "react";
import type { Categoria } from "@/lib/types";

// Simple looping SVG animation with 2-3 keyframes per category.
export function ExerciseAnimation({ categoria, size = 220 }: { categoria: Categoria; size?: number }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setFrame((f) => (f + 1) % 3), 800);
    return () => clearInterval(id);
  }, []);

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className="mx-auto rounded-2xl bg-aqua-soft/40 dark:bg-aqua-soft/20"
      role="img"
      aria-label={`Animación de ${categoria}`}
    >
      {/* Water lines */}
      <path d="M0 155 Q 25 148 50 155 T 100 155 T 150 155 T 200 155 V200 H0 Z" fill="var(--aqua)" opacity="0.25" />
      <path d="M0 170 Q 25 163 50 170 T 100 170 T 150 170 T 200 170 V200 H0 Z" fill="var(--aqua)" opacity="0.4" />
      <Figure categoria={categoria} frame={frame} />
    </svg>
  );
}

function Figure({ categoria, frame }: { categoria: Categoria; frame: number }) {
  const stroke = "var(--deep)";
  const s = { stroke, strokeWidth: 4, strokeLinecap: "round" as const, fill: "none" };

  switch (categoria) {
    case "Calentamiento": {
      // Rotate arms in circle
      const angles = [-30, 30, 90];
      const a = angles[frame];
      const x2 = 100 + 30 * Math.cos((a * Math.PI) / 180);
      const y2 = 100 + 30 * Math.sin((a * Math.PI) / 180);
      return (
        <g>
          <circle cx="100" cy="70" r="14" fill={stroke} />
          <line x1="100" y1="84" x2="100" y2="140" {...s} />
          <line x1="100" y1="100" x2={x2} y2={y2} {...s} />
          <line x1="100" y1="100" x2={200 - x2} y2={y2} {...s} />
          <line x1="100" y1="140" x2="88" y2="170" {...s} />
          <line x1="100" y1="140" x2="112" y2="170" {...s} />
        </g>
      );
    }
    case "Cardio acuático": {
      // Marching legs
      const legL = [160, 170, 155];
      const legR = [170, 155, 165];
      const armL = [70, 90, 110];
      const armR = [110, 90, 70];
      return (
        <g>
          <circle cx="100" cy="60" r="14" fill={stroke} />
          <line x1="100" y1="74" x2="100" y2="130" {...s} />
          <line x1="100" y1="90" x2="75" y2={armL[frame]} {...s} />
          <line x1="100" y1="90" x2="125" y2={armR[frame]} {...s} />
          <line x1="100" y1="130" x2="90" y2={legL[frame]} {...s} />
          <line x1="100" y1="130" x2="110" y2={legR[frame]} {...s} />
        </g>
      );
    }
    case "Tonificación": {
      // Arms curl with dumbbells
      const armY = [130, 100, 80];
      const y = armY[frame];
      return (
        <g>
          <circle cx="100" cy="55" r="14" fill={stroke} />
          <line x1="100" y1="69" x2="100" y2="135" {...s} />
          <line x1="100" y1="90" x2="70" y2={y} {...s} />
          <line x1="100" y1="90" x2="130" y2={y} {...s} />
          <rect x="60" y={y - 6} width="20" height="12" rx="3" fill="var(--coral)" />
          <rect x="120" y={y - 6} width="20" height="12" rx="3" fill="var(--coral)" />
          <line x1="100" y1="135" x2="88" y2="165" {...s} />
          <line x1="100" y1="135" x2="112" y2="165" {...s} />
        </g>
      );
    }
    case "Natación": {
      // Horizontal swimmer with arm cycle
      const armAngles = [200, 250, 300];
      const a = armAngles[frame];
      const x2 = 110 + 25 * Math.cos((a * Math.PI) / 180);
      const y2 = 100 + 25 * Math.sin((a * Math.PI) / 180);
      return (
        <g>
          <circle cx="60" cy="100" r="12" fill={stroke} />
          <line x1="70" y1="100" x2="140" y2="105" {...s} />
          <line x1="110" y1="100" x2={x2} y2={y2} {...s} />
          <line x1="140" y1="105" x2="160" y2={frame === 1 ? 90 : 115} {...s} />
          <line x1="140" y1="105" x2="160" y2={frame === 1 ? 120 : 95} {...s} />
        </g>
      );
    }
    case "Estiramiento/Enfriamiento": {
      // Slow stretch, arms up
      const armY = [100, 80, 70];
      const y = armY[frame];
      return (
        <g>
          <circle cx="100" cy="60" r="14" fill={stroke} />
          <line x1="100" y1="74" x2="100" y2="140" {...s} />
          <line x1="100" y1="90" x2="75" y2={y} {...s} />
          <line x1="100" y1="90" x2="125" y2={y} {...s} />
          <line x1="100" y1="140" x2="88" y2="170" {...s} />
          <line x1="100" y1="140" x2="112" y2="170" {...s} />
        </g>
      );
    }
  }
}
