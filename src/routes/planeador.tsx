import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Save, Trash2, X, Eraser } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/AppLayout";
import { usePlan, useSesiones } from "@/lib/storage";
import { CATEGORIA_ABBR, EQUIPO_ABBR, GRUPO_ABBR } from "@/lib/types";
import { catEmoji, fmtDur, totalSeg } from "@/lib/utils-app";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/planeador")({
  component: Planeador,
});

function Planeador() {
  const { plan, update, clear } = usePlan();
  const { add } = useSesiones();

  const totalSec = totalSeg(plan.ejercicios);
  const totalMin = Math.round(totalSec / 60);
  const objSec = plan.objetivoMin * 60;
  const pct = Math.min(100, Math.round((totalSec / objSec) * 100));

  const state: "corto" | "correcto" | "excedido" =
    totalSec === 0 ? "corto" : totalSec < objSec - 120 ? "corto" : totalSec > objSec + 120 ? "excedido" : "correcto";

  const move = (idx: number, dir: -1 | 1) => {
    update((prev) => {
      const next = [...prev.ejercicios];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, ejercicios: next };
    });
  };
  const remove = (slotId: string) => {
    update((prev) => ({ ...prev, ejercicios: prev.ejercicios.filter((e) => e.slotId !== slotId) }));
  };
  const editIndic = (slotId: string, val: string) => {
    update((prev) => ({
      ...prev,
      ejercicios: prev.ejercicios.map((e) => (e.slotId === slotId ? { ...e, indicacionesPersonalizadas: val } : e)),
    }));
  };

  const save = () => {
    if (plan.ejercicios.length === 0) {
      toast.error("Agrega ejercicios antes de guardar");
      return;
    }
    const nombre = plan.nombre.trim() || "Sesión sin nombre";
    add({
      id: crypto.randomUUID(),
      nombre,
      objetivoMin: plan.objetivoMin,
      ejercicios: plan.ejercicios,
      creadaEn: Date.now(),
    });
    toast.success(`Sesión "${nombre}" guardada`);
    clear();
  };

  return (
    <AppLayout>
      <section className="mb-4">
        <div className="text-xs font-semibold uppercase tracking-widest text-primary">Planeador</div>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Arma tu sesión</h2>
      </section>

      {/* Header card */}
      <div className="mb-4 rounded-3xl border border-border bg-card p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px_auto]">
          <label className="block">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Nombre</div>
            <input
              value={plan.nombre}
              onChange={(e) => update((p) => ({ ...p, nombre: e.target.value }))}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
          <label className="block">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Objetivo (min)</div>
            <input
              type="number"
              min={5}
              max={120}
              value={plan.objetivoMin}
              onChange={(e) => update((p) => ({ ...p, objetivoMin: Number(e.target.value) || 45 }))}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              onClick={save}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-coral px-3 py-2 text-sm font-semibold text-coral-foreground shadow-sm hover:opacity-90 sm:flex-none"
            >
              <Save className="h-4 w-4" /> Guardar
            </button>
            <button
              onClick={() => {
                if (confirm("¿Limpiar planeador?")) clear();
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              <Eraser className="h-4 w-4" /> Limpiar
            </button>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs font-medium">
            <span className="text-muted-foreground">
              {totalMin} min / {plan.objetivoMin} min · {plan.ejercicios.length} ejercicios
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                state === "correcto" && "bg-primary/15 text-primary",
                state === "corto" && "bg-aqua-soft/40 text-deep",
                state === "excedido" && "bg-coral/15 text-coral",
              )}
            >
              {state === "correcto" ? "✅ Duración correcta" : state === "corto" ? "⏳ Corto" : "⚠️ Excedido"}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className={cn(
                "h-full transition-all",
                state === "excedido" ? "bg-coral" : "bg-primary",
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Ejercicios list */}
      {plan.ejercicios.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">Aún no hay ejercicios en tu plan.</p>
          <Link
            to="/"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Ir a Biblioteca
          </Link>
        </div>
      ) : (
        <ol className="space-y-2">
          {plan.ejercicios.map((e, idx) => (
            <li key={e.slotId} className="rounded-2xl border border-border bg-card p-3 shadow-sm">
              <div className="flex items-start gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {idx + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <div className="text-sm font-semibold text-foreground">{e.nombre}</div>
                    <span className="text-[10px] rounded-full bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
                      {catEmoji(e.categoria)} {CATEGORIA_ABBR[e.categoria]}
                    </span>
                    <span className="text-[10px] rounded-full bg-aqua-soft/40 px-2 py-0.5 font-semibold text-deep">
                      💪 {GRUPO_ABBR[e.grupoMuscular]}
                    </span>
                    <span className="text-[10px] rounded-full bg-aqua-soft/40 px-2 py-0.5 font-semibold text-deep">
                      🎒 {EQUIPO_ABBR[e.equipo]}
                    </span>
                    <span className="text-[10px] rounded-full bg-primary/15 px-2 py-0.5 font-semibold text-primary">
                      ⏱ {fmtDur(e.duracionSeg)}
                    </span>
                  </div>
                  <textarea
                    value={e.indicacionesPersonalizadas}
                    onChange={(ev) => editIndic(e.slotId, ev.target.value)}
                    placeholder="Indicaciones pers..."
                    rows={2}
                    className="mt-2 w-full rounded-xl border border-input bg-background p-2 text-xs outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="rounded-lg border border-border p-1 text-muted-foreground hover:bg-accent disabled:opacity-30"
                    aria-label="Subir"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => move(idx, 1)}
                    disabled={idx === plan.ejercicios.length - 1}
                    className="rounded-lg border border-border p-1 text-muted-foreground hover:bg-accent disabled:opacity-30"
                    aria-label="Bajar"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => remove(e.slotId)}
                    className="rounded-lg border border-border p-1 text-coral hover:bg-coral/10"
                    aria-label="Quitar"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </AppLayout>
  );
}

// keep imports used
void Trash2;
