import type { Categoria, Ejercicio } from "./types";

export function fmtDur(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}

export function totalSeg(list: { duracionSeg: number }[]) {
  return list.reduce((a, b) => a + b.duracionSeg, 0);
}

// Icono/emoji por categoría
export function catEmoji(c: Categoria): string {
  switch (c) {
    case "Calentamiento":
      return "🌀";
    case "Cardio acuático":
      return "⚡";
    case "Tonificación":
      return "💪";
    case "Natación":
      return "🏊";
    case "Estiramiento/Enfriamiento":
      return "🧊";
  }
}

export function sugerirSiguiente(actual: Ejercicio, lib: Ejercicio[]): Ejercicio | null {
  const pool = lib.filter((e) => e.id !== actual.id);
  const pick = (arr: Ejercicio[]) => (arr.length ? arr[Math.floor(Math.random() * arr.length)] : null);

  switch (actual.categoria) {
    case "Calentamiento":
      return pick(pool.filter((e) => e.categoria === "Cardio acuático" || e.categoria === "Natación"));
    case "Cardio acuático":
      return pick(pool.filter((e) => e.categoria === "Tonificación" || e.categoria === "Natación"));
    case "Tonificación":
      return pick(pool.filter((e) => e.categoria === "Tonificación" && e.grupoMuscular !== actual.grupoMuscular));
    case "Natación":
      return pick(
        pool.filter((e) => e.categoria === "Estiramiento/Enfriamiento" || e.categoria === "Tonificación"),
      );
    case "Estiramiento/Enfriamiento":
      return pick(pool.filter((e) => e.categoria === "Estiramiento/Enfriamiento"));
  }
}
