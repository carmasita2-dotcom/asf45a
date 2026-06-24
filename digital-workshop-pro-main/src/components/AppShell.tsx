import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export function AppShell({
  title,
  subtitle,
  accent = "gold",
  children,
  actions,
}: {
  title: string;
  subtitle?: string;
  accent?: "gold" | "neon";
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className={`pointer-events-none absolute -top-40 left-1/3 h-[500px] w-[500px] rounded-full blur-[140px] ${
          accent === "neon" ? "bg-neon-pink/20" : "bg-gold/15"
        }`}
      />
      <header className="relative z-10 border-b border-border/60 bg-card/40 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card transition hover:border-gold/40"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div
              className={`grid h-10 w-10 place-items-center rounded-xl ${
                accent === "neon" ? "bg-gradient-neon shadow-neon" : "bg-gradient-gold shadow-gold"
              }`}
            >
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <div className="text-lg font-black leading-tight">{title}</div>
              {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
            </div>
          </div>
          <div className="flex items-center gap-2">{actions}</div>
        </div>
      </header>
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-10">{children}</main>
    </div>
  );
}
