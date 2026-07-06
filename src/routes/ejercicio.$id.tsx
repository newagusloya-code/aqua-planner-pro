import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/AppLayout";
import { ExerciseAnimation } from "@/components/ExerciseAnimation";
import { useLibrary, usePlan } from "@/lib/storage";
import { CATEGORIA_ABBR, EQUIPO_ABBR, GRUPO_ABBR } from "@/lib/types";
import { catEmoji, fmtDur, sugerirSiguiente } from "@/lib/utils-app";

export const Route = createFileRoute("/ejercicio/$id")({
  component: Detail,
  notFoundComponent: () => (
    <AppLayout>
      <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
        Ejercicio no encontrado.
      </div>
    </AppLayout>
  ),
});

const INDICACIONES_SUGERIDAS = [
  "Más lento",
  "Más rápido",
  "Menor rango",
  "Mayor rango",
  "Con apoyo",
  "Sin apoyo",
  "A profundidad media",
  "En zona baja",
  "Con respiración controlada",
  "Reducir impacto",
  "Enfocar técnica",
];

function Detail() {
  const { id } = Route.useParams();
  const { lib } = useLibrary();
  const { plan, update } = usePlan();
  const navigate = useNavigate();
  const [indic, setIndic] = useState("");

  const ej = useMemo(() => lib.find((e) => e.id === id), [lib, id]);
  const sig = useMemo(() => (ej ? sugerirSiguiente(ej, lib) : null), [ej, lib]);

  if (!ej) {
    return (
      <AppLayout>
        <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          Ejercicio no encontrado.
        </div>
      </AppLayout>
    );
  }

  const addToPlan = (targetId: string, targetIndic: string) => {
    const target = lib.find((e) => e.id === targetId);
    if (!target) return;
    update((prev) => ({
      ...prev,
      ejercicios: [
        ...prev.ejercicios,
        {
          ...target,
          slotId: crypto.randomUUID(),
          indicacionesPersonalizadas: targetIndic,
        },
      ],
    }));
    toast.success(`"${target.nombre}" agregado al planeador`);
  };

  return (
    <AppLayout>
      <button
        onClick={() => navigate({ to: "/" })}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Biblioteca
      </button>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-4 shadow-sm">
          <ExerciseAnimation categoria={ej.categoria} />
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Pill>{catEmoji(ej.categoria)} {CATEGORIA_ABBR[ej.categoria]}</Pill>
            <Pill>💪 {GRUPO_ABBR[ej.grupoMuscular]}</Pill>
            <Pill>🎒 {EQUIPO_ABBR[ej.equipo]}</Pill>
            <Pill>⏱ {fmtDur(ej.duracionSeg)}</Pill>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold leading-tight text-foreground">{ej.nombre}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{ej.descripcionCorta}</p>
          </div>

          <Section title="Indicaciones base">
            <p className="text-sm text-foreground/90">{ej.indicacionesBase}</p>
          </Section>

          <Section title="Indicaciones personalizadas">
            <textarea
              value={indic}
              onChange={(e) => setIndic(e.target.value)}
              placeholder="Ej. Más lento, mayor rango, enfocar técnica..."
              rows={3}
              className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {INDICACIONES_SUGERIDAS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setIndic((prev) => (prev ? `${prev}, ${s}` : s))}
                  className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  + {s}
                </button>
              ))}
            </div>
          </Section>

          <Section title="⚠️ Precauciones">
            <p className="text-sm text-foreground/90">{ej.precauciones}</p>
          </Section>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => addToPlan(ej.id, indic)}
              className="inline-flex items-center gap-2 rounded-full bg-coral px-4 py-2 text-sm font-semibold text-coral-foreground shadow-sm hover:opacity-90"
            >
              <Plus className="h-4 w-4" /> Agregar al planeador
            </button>
            <Link
              to="/planeador"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-accent"
            >
              Ver plan ({plan.ejercicios.length})
            </Link>
          </div>
        </div>
      </div>

      {/* Sugerido */}
      <div className="mt-6 rounded-3xl border border-border bg-card p-4 shadow-sm">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Sparkles className="h-4 w-4 text-primary" /> Sig. sugerido
        </div>
        {sig ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <Link to="/ejercicio/$id" params={{ id: sig.id }} className="text-base font-semibold hover:underline">
                {sig.nombre}
              </Link>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <Pill>{catEmoji(sig.categoria)} {CATEGORIA_ABBR[sig.categoria]}</Pill>
                <Pill>💪 {GRUPO_ABBR[sig.grupoMuscular]}</Pill>
                <Pill>⏱ {fmtDur(sig.duracionSeg)}</Pill>
              </div>
            </div>
            <button
              onClick={() => addToPlan(sig.id, "")}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Plus className="h-4 w-4" /> Agregar
            </button>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">Sesión lista ✅</div>
        )}
      </div>
    </AppLayout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
      {children}
    </span>
  );
}
