import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Filter, CheckCircle2, AlertTriangle, Waves } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { ExerciseThumbnail } from "@/components/ExerciseThumbnail";
import { useLibrary } from "@/lib/storage";
import type { Categoria, Equipo, GrupoMuscular } from "@/lib/types";
import { CATEGORIA_ABBR, EQUIPO_ABBR, GRUPO_ABBR } from "@/lib/types";
import { catEmoji, fmtDur } from "@/lib/utils-app";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  component: Biblioteca,
});

const CATS: Categoria[] = [
  "Calentamiento",
  "Cardio acuático",
  "Tonificación",
  "Natación",
  "Estiramiento/Enfriamiento",
];
const GRUPOS: GrupoMuscular[] = ["Piernas", "Brazos", "Core", "Espalda", "Pecho/Hombro", "Cuerpo completo"];
const EQUIPOS: Equipo[] = [
  "Ninguno",
  "Mancuernas acuáticas",
  "Popote acuático",
  "Tabla",
  "Pared",
  "Pelota",
  "Aro",
  "Escalón",
  "Flotador",
];

function Biblioteca() {
  const { lib } = useLibrary();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Categoria | "">("");
  const [grp, setGrp] = useState<GrupoMuscular | "">("");
  const [eq, setEq] = useState<Equipo | "">("");
  const [showStats, setShowStats] = useState(false);

  const filtered = useMemo(() => {
    const qn = q.trim().toLowerCase();
    return lib.filter((e) => {
      if (cat && e.categoria !== cat) return false;
      if (grp && e.grupoMuscular !== grp) return false;
      if (eq && e.equipo !== eq) return false;
      if (qn && !e.nombre.toLowerCase().includes(qn)) return false;
      return true;
    });
  }, [lib, q, cat, grp, eq]);

  const stats = useMemo(() => {
    const byCat: Record<string, number> = {};
    const byEq: Record<string, number> = {};
    for (const e of lib) {
      byCat[e.categoria] = (byCat[e.categoria] || 0) + 1;
      byEq[e.equipo] = (byEq[e.equipo] || 0) + 1;
    }
    const req = [
      { key: "Calent.", ok: (byCat["Calentamiento"] || 0) >= 5, val: byCat["Calentamiento"] || 0, min: 5 },
      { key: "Cardio Ac.", ok: (byCat["Cardio acuático"] || 0) >= 10, val: byCat["Cardio acuático"] || 0, min: 10 },
      { key: "Tonif.", ok: (byCat["Tonificación"] || 0) >= 36, val: byCat["Tonificación"] || 0, min: 36 },
      { key: "Nat.", ok: (byCat["Natación"] || 0) >= 10, val: byCat["Natación"] || 0, min: 10 },
      { key: "Enfr.", ok: (byCat["Estiramiento/Enfriamiento"] || 0) >= 5, val: byCat["Estiramiento/Enfriamiento"] || 0, min: 5 },
      { key: "Manc.", ok: (byEq["Mancuernas acuáticas"] || 0) >= 10, val: byEq["Mancuernas acuáticas"] || 0, min: 10 },
      { key: "Popote", ok: (byEq["Popote acuático"] || 0) >= 10, val: byEq["Popote acuático"] || 0, min: 10 },
      { key: "Tabla", ok: (byEq["Tabla"] || 0) >= 10, val: byEq["Tabla"] || 0, min: 10 },
      { key: "Pelota", ok: (byEq["Pelota"] || 0) >= 6, val: byEq["Pelota"] || 0, min: 6 },
    ];
    return { total: lib.length, byCat, byEq, req, allOk: req.every((r) => r.ok) };
  }, [lib]);

  return (
    <AppLayout>
      {/* Hero */}
      <section className="mb-4 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
            <Waves className="h-3.5 w-3.5" />
            Biblioteca
          </div>
          <h2 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Ejercicios acuáticos</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} de {lib.length} ejercicios
          </p>
        </div>
        <button
          onClick={() => setShowStats((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-accent"
        >
          {stats.allOk ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <AlertTriangle className="h-4 w-4 text-coral" />}
          Stats
        </button>
      </section>

      {showStats && <StatsPanel stats={stats} />}

      {/* Filters */}
      <div className="mb-4 space-y-3 rounded-2xl border border-border bg-card p-3 shadow-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar ejercicio..."
            className="w-full rounded-xl border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <FilterRow label="Cat." value={cat} setValue={(v) => setCat(v as Categoria | "")}
          options={CATS} format={(v) => (v ? CATEGORIA_ABBR[v as Categoria] : "Todas")} />
        <FilterRow label="Grupo" value={grp} setValue={(v) => setGrp(v as GrupoMuscular | "")}
          options={GRUPOS} format={(v) => (v ? GRUPO_ABBR[v as GrupoMuscular] : "Todos")} />
        <FilterRow label="Equipo" value={eq} setValue={(v) => setEq(v as Equipo | "")}
          options={EQUIPOS} format={(v) => (v ? EQUIPO_ABBR[v as Equipo] : "Todos")} />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((e, i) => (
          <Link
            key={e.id}
            to="/ejercicio/$id"
            params={{ id: e.id }}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="relative aspect-[3/2] w-full overflow-hidden">
              <ExerciseThumb categoria={e.categoria} seed={i} />
              <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-semibold text-foreground shadow-sm">
                {catEmoji(e.categoria)} {CATEGORIA_ABBR[e.categoria]}
              </span>
              <span className="absolute right-2 top-2 rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-semibold text-primary-foreground shadow-sm">
                ⏱ {fmtDur(e.duracionSeg)}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-3">
              <div className="line-clamp-2 text-sm font-semibold leading-tight text-foreground">{e.nombre}</div>
              <div className="mt-auto flex flex-wrap gap-1">
                <Chip>💪 {GRUPO_ABBR[e.grupoMuscular]}</Chip>
                <Chip variant="soft">🎒 {EQUIPO_ABBR[e.equipo]}</Chip>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          Sin resultados. Ajusta filtros.
        </div>
      )}
    </AppLayout>
  );
}

function FilterRow({
  label,
  value,
  setValue,
  options,
  format,
}: {
  label: string;
  value: string;
  setValue: (v: string) => void;
  options: readonly string[];
  format: (v: string) => string;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Filter className="h-3 w-3" /> {label}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <ChipButton active={value === ""} onClick={() => setValue("")}>
          {format("")}
        </ChipButton>
        {options.map((o) => (
          <ChipButton key={o} active={value === o} onClick={() => setValue(o)}>
            {format(o)}
          </ChipButton>
        ))}
      </div>
    </div>
  );
}

function ChipButton({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      )}
    >
      {children}
    </button>
  );
}

function Chip({ children, variant = "solid" }: { children: React.ReactNode; variant?: "solid" | "soft" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
        variant === "solid" ? "bg-secondary text-secondary-foreground" : "bg-aqua-soft/40 text-deep",
      )}
    >
      {children}
    </span>
  );
}

function StatsPanel({ stats }: { stats: ReturnType<typeof buildStats> }) {
  return (
    <div className="mb-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-semibold">Resumen · {stats.total} ejercicios</div>
        {stats.allOk ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
            <CheckCircle2 className="h-3.5 w-3.5" /> Biblioteca OK
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-coral/15 px-2 py-1 text-xs font-semibold text-coral">
            <AlertTriangle className="h-3.5 w-3.5" /> Faltan mínimos
          </span>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {stats.req.map((r) => (
          <div
            key={r.key}
            className={cn(
              "rounded-xl border p-2 text-center",
              r.ok ? "border-primary/30 bg-primary/5" : "border-coral/40 bg-coral/10",
            )}
          >
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{r.key}</div>
            <div className={cn("text-lg font-bold", r.ok ? "text-primary" : "text-coral")}>{r.val}</div>
            <div className="text-[10px] text-muted-foreground">mín {r.min}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// dummy type helper for StatsPanel typing
function buildStats() {
  return {} as {
    total: number;
    byCat: Record<string, number>;
    byEq: Record<string, number>;
    req: { key: string; ok: boolean; val: number; min: number }[];
    allOk: boolean;
  };
}
