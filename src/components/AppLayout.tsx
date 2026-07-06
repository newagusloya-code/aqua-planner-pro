import { Link, useRouterState } from "@tanstack/react-router";
import { Moon, Sun, LibraryBig, ClipboardList, Bookmark } from "lucide-react";
import { useTheme } from "@/lib/theme";
import logo from "@/assets/cmbi-logo.asset.json";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Biblio.", icon: LibraryBig },
  { to: "/planeador", label: "Plan", icon: ClipboardList },
  { to: "/sesiones", label: "Sesiones", icon: Bookmark },
] as const;

export function AppLayout({ children }: { children: ReactNode }) {
  const { theme, toggle } = useTheme();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <div className="wave-bg min-h-screen">
      {/* Top header */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <img src={logo.url} alt="CMBI" className="h-10 w-10 rounded-full border border-border shadow-sm" />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">CMBI</div>
            <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">Alberca Integral</h1>
          </div>
          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                  isActive(n.to)
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            ))}
          </nav>
          <button
            onClick={toggle}
            aria-label="Cambiar tema"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-accent"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-4 md:pb-10">{children}</main>

      {/* Bottom nav mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/95 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 text-[11px] font-medium",
                isActive(n.to) ? "text-primary" : "text-muted-foreground",
              )}
            >
              <n.icon className="h-5 w-5" />
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
