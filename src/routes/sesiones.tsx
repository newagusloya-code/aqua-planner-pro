import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { Copy, Download, Eye, Pencil, Trash2, Upload, RotateCcw, X, Save } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/AppLayout";
import { useLibrary, usePlan, useSesiones } from "@/lib/storage";
import type { Sesion } from "@/lib/types";
import { CATEGORIA_ABBR, EQUIPO_ABBR, GRUPO_ABBR } from "@/lib/types";
import { catEmoji, fmtDur, totalSeg } from "@/lib/utils-app";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sesiones")({
  component: SesionesPage,
});

function SesionesPage() {
  const { sesiones, remove, duplicate, save: saveAll, update } = useSesiones();
  const { lib, replace: replaceLib } = useLibrary();
  const { update: updatePlan } = usePlan();
  const [viewing, setViewing] = useState<Sesion | null>(null);
  const [editing, setEditing] = useState<Sesion | null>(null);

  // Export selection
  const [showExport, setShowExport] = useState(false);
  const [expOpts, setExpOpts] = useState({
    biblio: false,
    todas: false,
    tema: false,
    stats: false,
    todo: false,
  });
  const [expSesIds, setExpSesIds] = useState<Set<string>>(new Set());

  const importRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const byCat: Record<string, number> = {};
    const byEq: Record<string, number> = {};
    for (const e of lib) {
      byCat[e.categoria] = (byCat[e.categoria] || 0) + 1;
      byEq[e.equipo] = (byEq[e.equipo] || 0) + 1;
    }
    return { total: lib.length, byCat, byEq };
  }, [lib]);

  const doExport = () => {
    const anyOpt = expOpts.biblio || expOpts.todas || expOpts.tema || expOpts.stats || expOpts.todo || expSesIds.size > 0;
    if (!anyOpt) {
      toast.error("Selecciona al menos una opción");
      return;
    }
    const includeAll = expOpts.todo;
    const payload: Record<string, unknown> = {
      tipo: "AlbercaIntegralBackup",
      fecha: new Date().toISOString(),
    };
    if (includeAll || expOpts.biblio) payload.biblioteca = lib;
    if (includeAll || expOpts.todas) payload.sesiones = sesiones;
    else if (expSesIds.size > 0) payload.sesiones = sesiones.filter((s) => expSesIds.has(s.id));
    if (includeAll || expOpts.tema) payload.tema = localStorage.getItem("ai:theme:v1") || "light";
    if (includeAll || expOpts.stats) payload.stats = stats;

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alberca-integral-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Respaldo descargado");
    setShowExport(false);
  };

  const doImport = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.biblioteca && Array.isArray(data.biblioteca)) {
        if (confirm(`El archivo contiene una biblioteca (${data.biblioteca.length} ejercicios). ¿Reemplazar la actual?`)) {
          replaceLib(data.biblioteca);
        }
      }
      if (data.sesiones && Array.isArray(data.sesiones)) {
        const modo = confirm(
          `Contiene ${data.sesiones.length} sesión(es).\n\nAceptar = AGREGAR a las existentes.\nCancelar = REEMPLAZAR todas.`,
        );
        if (modo) {
          saveAll([...(data.sesiones as Sesion[]), ...sesiones]);
        } else {
          saveAll(data.sesiones as Sesion[]);
        }
      }
      if (typeof data.tema === "string") {
        localStorage.setItem("ai:theme:v1", data.tema);
      }
      toast.success("Respaldo importado");
    } catch (e) {
      console.error(e);
      toast.error("Archivo JSON inválido");
    }
  };

  const doReset = () => {
    if (!confirm("Esto borrará biblioteca personalizada, sesiones y planeador. ¿Continuar?")) return;
    localStorage.removeItem("ai:library:v1");
    localStorage.removeItem("ai:sesiones:v1");
    localStorage.removeItem("ai:plan:v1");
    toast.success("Datos locales reiniciados. Recarga la página.");
    setTimeout(() => window.location.reload(), 800);
  };

  const loadIntoPlan = (s: Sesion) => {
    updatePlan(() => ({ ...s, id: "draft" }));
    toast.success(`Cargada "${s.nombre}" en el planeador`);
  };

  return (
    <AppLayout>
      <section className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-primary">Mis Sesiones</div>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
            {sesiones.length} sesion{sesiones.length === 1 ? "" : "es"} guardada{sesiones.length === 1 ? "" : "s"}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowExport(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent"
          >
            <Download className="h-3.5 w-3.5" /> Exportar
          </button>
          <button
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent"
          >
            <Upload className="h-3.5 w-3.5" /> Importar
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) doImport(f);
              if (importRef.current) importRef.current.value = "";
            }}
          />
          <button
            onClick={doReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-coral/40 bg-coral/10 px-3 py-1.5 text-xs font-medium text-coral hover:bg-coral/20"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </section>

      {sesiones.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No hay sesiones guardadas todavía. Crea una en el planeador.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sesiones.map((s) => {
            const totalMin = Math.round(totalSeg(s.ejercicios) / 60);
            return (
              <div key={s.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-base font-semibold">{s.nombre}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {new Date(s.creadaEn).toLocaleDateString()}
                    </div>
                  </div>
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                    ⏱ {totalMin}/{s.objetivoMin}m
                  </span>
                </div>
                <div className="mb-3 text-xs text-muted-foreground">{s.ejercicios.length} ejercicios</div>
                <div className="flex flex-wrap gap-1.5">
                  <MiniBtn onClick={() => setViewing(s)} icon={<Eye className="h-3 w-3" />}>Ver</MiniBtn>
                  <MiniBtn onClick={() => setEditing({ ...s })} icon={<Pencil className="h-3 w-3" />}>Editar</MiniBtn>
                  <MiniBtn onClick={() => duplicate(s.id)} icon={<Copy className="h-3 w-3" />}>Dup.</MiniBtn>
                  <MiniBtn onClick={() => loadIntoPlan(s)} icon={<Save className="h-3 w-3" />}>Al plan</MiniBtn>
                  <MiniBtn
                    variant="danger"
                    onClick={() => {
                      if (confirm(`¿Borrar "${s.nombre}"?`)) remove(s.id);
                    }}
                    icon={<Trash2 className="h-3 w-3" />}
                  >
                    Borrar
                  </MiniBtn>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View modal */}
      {viewing && <ViewModal sesion={viewing} onClose={() => setViewing(null)} />}
      {editing && (
        <EditModal
          sesion={editing}
          onClose={() => setEditing(null)}
          onSave={(s) => {
            update(s);
            toast.success("Cambios guardados");
            setEditing(null);
          }}
        />
      )}

      {/* Export modal */}
      {showExport && (
        <Modal onClose={() => setShowExport(false)} title="Exportar respaldo">
          <div className="space-y-2 text-sm">
            <Check label="✅ Biblioteca completa" checked={expOpts.biblio} onChange={(v) => setExpOpts((p) => ({ ...p, biblio: v }))} />
            <Check label="📦 Todas las sesiones guardadas" checked={expOpts.todas} onChange={(v) => setExpOpts((p) => ({ ...p, todas: v }))} />
            <Check label="🎨 Preferencia de tema" checked={expOpts.tema} onChange={(v) => setExpOpts((p) => ({ ...p, tema: v }))} />
            <Check label="📊 Stats / validación" checked={expOpts.stats} onChange={(v) => setExpOpts((p) => ({ ...p, stats: v }))} />
            <Check label="🌊 Todo" checked={expOpts.todo} onChange={(v) => setExpOpts((p) => ({ ...p, todo: v }))} />
            {!expOpts.todas && !expOpts.todo && sesiones.length > 0 && (
              <div className="mt-3">
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  O selecciona sesiones específicas
                </div>
                <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-border p-2">
                  {sesiones.map((s) => {
                    const checked = expSesIds.has(s.id);
                    return (
                      <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 hover:bg-accent">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            setExpSesIds((prev) => {
                              const n = new Set(prev);
                              if (e.target.checked) n.add(s.id);
                              else n.delete(s.id);
                              return n;
                            });
                          }}
                        />
                        <span className="truncate text-sm">{s.nombre}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            <button
              onClick={doExport}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-coral px-4 py-2 text-sm font-semibold text-coral-foreground hover:opacity-90"
            >
              <Download className="h-4 w-4" /> Descargar JSON
            </button>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}

function MiniBtn({
  children,
  onClick,
  icon,
  variant = "default",
}: {
  children: React.ReactNode;
  onClick: () => void;
  icon?: React.ReactNode;
  variant?: "default" | "danger";
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
        variant === "danger"
          ? "border-coral/40 text-coral hover:bg-coral/10"
          : "border-border text-foreground hover:bg-accent",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border p-2 hover:bg-accent">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl border border-border bg-card p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-accent">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ViewModal({ sesion, onClose }: { sesion: Sesion; onClose: () => void }) {
  const totalMin = Math.round(totalSeg(sesion.ejercicios) / 60);
  return (
    <Modal title={sesion.nombre} onClose={onClose}>
      <div className="mb-3 flex flex-wrap gap-1.5 text-[11px]">
        <span className="rounded-full bg-primary/15 px-2 py-0.5 font-semibold text-primary">
          ⏱ {totalMin} / {sesion.objetivoMin} min
        </span>
        <span className="rounded-full bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
          🌊 {sesion.ejercicios.length} ejercicios
        </span>
      </div>
      <ol className="space-y-2">
        {sesion.ejercicios.map((e, i) => (
          <li key={e.slotId} className="rounded-xl border border-border p-2">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                {i + 1}
              </span>
              <span className="flex-1 truncate text-sm font-semibold">{e.nombre}</span>
              <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                {fmtDur(e.duracionSeg)}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap gap-1 text-[10px]">
              <span className="rounded-full bg-secondary px-1.5 py-0.5 font-semibold text-secondary-foreground">
                {catEmoji(e.categoria)} {CATEGORIA_ABBR[e.categoria]}
              </span>
              <span className="rounded-full bg-aqua-soft/40 px-1.5 py-0.5 font-semibold text-deep">
                💪 {GRUPO_ABBR[e.grupoMuscular]}
              </span>
              <span className="rounded-full bg-aqua-soft/40 px-1.5 py-0.5 font-semibold text-deep">
                🎒 {EQUIPO_ABBR[e.equipo]}
              </span>
            </div>
            {e.indicacionesPersonalizadas && (
              <div className="mt-1 text-[11px] italic text-muted-foreground">✏️ {e.indicacionesPersonalizadas}</div>
            )}
          </li>
        ))}
      </ol>
    </Modal>
  );
}

function EditModal({ sesion, onClose, onSave }: { sesion: Sesion; onClose: () => void; onSave: (s: Sesion) => void }) {
  const [draft, setDraft] = useState<Sesion>(sesion);
  const totalMin = Math.round(totalSeg(draft.ejercicios) / 60);

  return (
    <Modal title="Editar sesión" onClose={onClose}>
      <label className="mb-2 block">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Nombre</div>
        <input
          value={draft.nombre}
          onChange={(e) => setDraft({ ...draft, nombre: e.target.value })}
          className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      <label className="mb-3 block">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Objetivo (min)</div>
        <input
          type="number"
          value={draft.objetivoMin}
          onChange={(e) => setDraft({ ...draft, objetivoMin: Number(e.target.value) || 45 })}
          className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      <div className="mb-2 text-xs text-muted-foreground">
        {totalMin} / {draft.objetivoMin} min · {draft.ejercicios.length} ejercicios
      </div>
      <ol className="mb-3 max-h-64 space-y-2 overflow-y-auto">
        {draft.ejercicios.map((e, idx) => (
          <li key={e.slotId} className="rounded-xl border border-border p-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 truncate text-sm font-semibold">
                {idx + 1}. {e.nombre}
              </div>
              <button
                onClick={() => setDraft({ ...draft, ejercicios: draft.ejercicios.filter((x) => x.slotId !== e.slotId) })}
                className="rounded-full p-1 text-coral hover:bg-coral/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              value={e.indicacionesPersonalizadas}
              onChange={(ev) =>
                setDraft({
                  ...draft,
                  ejercicios: draft.ejercicios.map((x) =>
                    x.slotId === e.slotId ? { ...x, indicacionesPersonalizadas: ev.target.value } : x,
                  ),
                })
              }
              rows={2}
              placeholder="Indicaciones pers..."
              className="mt-1 w-full rounded-lg border border-input bg-background p-2 text-xs outline-none"
            />
          </li>
        ))}
      </ol>
      <button
        onClick={() => onSave(draft)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
      >
        <Save className="h-4 w-4" /> Guardar cambios
      </button>
    </Modal>
  );
}
