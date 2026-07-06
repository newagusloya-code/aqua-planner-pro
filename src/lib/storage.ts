import { useCallback, useEffect, useState } from "react";
import type { Ejercicio, Sesion } from "./types";
import { EJERCICIOS_INICIALES } from "./exercises";

const LIB_KEY = "ai:library:v1";
const SES_KEY = "ai:sesiones:v1";
const THEME_KEY = "ai:theme:v1";

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function useLibrary() {
  const [lib, setLib] = useState<Ejercicio[]>(EJERCICIOS_INICIALES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readJSON<Ejercicio[] | null>(LIB_KEY, null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      setLib(stored);
    } else {
      writeJSON(LIB_KEY, EJERCICIOS_INICIALES);
    }
    setReady(true);
  }, []);

  const replace = useCallback((next: Ejercicio[]) => {
    setLib(next);
    writeJSON(LIB_KEY, next);
  }, []);

  return { lib, replace, ready };
}

export function useSesiones() {
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSesiones(readJSON<Sesion[]>(SES_KEY, []));
    setReady(true);
  }, []);

  const save = useCallback((next: Sesion[]) => {
    setSesiones(next);
    writeJSON(SES_KEY, next);
  }, []);

  const add = useCallback((s: Sesion) => {
    setSesiones((prev) => {
      const next = [s, ...prev];
      writeJSON(SES_KEY, next);
      return next;
    });
  }, []);

  const update = useCallback((s: Sesion) => {
    setSesiones((prev) => {
      const next = prev.map((x) => (x.id === s.id ? s : x));
      writeJSON(SES_KEY, next);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setSesiones((prev) => {
      const next = prev.filter((x) => x.id !== id);
      writeJSON(SES_KEY, next);
      return next;
    });
  }, []);

  const duplicate = useCallback((id: string) => {
    setSesiones((prev) => {
      const s = prev.find((x) => x.id === id);
      if (!s) return prev;
      const copy: Sesion = { ...s, id: crypto.randomUUID(), nombre: `${s.nombre} (copia)`, creadaEn: Date.now() };
      const next = [copy, ...prev];
      writeJSON(SES_KEY, next);
      return next;
    });
  }, []);

  return { sesiones, save, add, update, remove, duplicate, ready };
}

// Planeador (borrador actual)
const PLAN_KEY = "ai:plan:v1";
export function usePlan() {
  const [plan, setPlan] = useState<Sesion>(() => ({
    id: "draft",
    nombre: "Sesión sin nombre",
    objetivoMin: 45,
    ejercicios: [],
    creadaEn: Date.now(),
  }));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readJSON<Sesion | null>(PLAN_KEY, null);
    if (stored) setPlan(stored);
    setReady(true);
  }, []);

  const update = useCallback((next: Sesion | ((p: Sesion) => Sesion)) => {
    setPlan((prev) => {
      const val = typeof next === "function" ? (next as (p: Sesion) => Sesion)(prev) : next;
      writeJSON(PLAN_KEY, val);
      return val;
    });
  }, []);

  const clear = useCallback(() => {
    const fresh: Sesion = {
      id: "draft",
      nombre: "Sesión sin nombre",
      objetivoMin: 45,
      ejercicios: [],
      creadaEn: Date.now(),
    };
    setPlan(fresh);
    writeJSON(PLAN_KEY, fresh);
  }, []);

  return { plan, update, clear, ready };
}

export { LIB_KEY, SES_KEY, THEME_KEY, PLAN_KEY };
