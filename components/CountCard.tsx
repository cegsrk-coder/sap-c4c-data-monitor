"use client";

import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { AnimatedNumber } from "./AnimatedNumber";
import type { CountResult } from "@/lib/odata";

export function CountCard({
  label,
  description,
  icon: Icon,
  result,
  isRefreshing,
  accentClass = "from-blue-500/20 to-fuchsia-500/10",
  iconClass = "text-blue-300",
}: {
  label: string;
  description: string;
  icon: LucideIcon;
  result: CountResult | undefined;
  isRefreshing: boolean;
  accentClass?: string;
  iconClass?: string;
}) {
  const ok = result?.ok === true;
  const value = ok ? (result as Extract<CountResult, { ok: true }>).value : null;
  const ms = result?.ms;
  const error = result && !result.ok ? result.error : null;

  return (
    <div className="gradient-border p-6 sm:p-7 relative overflow-hidden">
      <div
        className={cn(
          "absolute -top-12 -right-12 size-40 rounded-full blur-3xl opacity-50 pointer-events-none bg-gradient-to-br",
          accentClass,
        )}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "size-10 rounded-xl bg-gradient-to-br flex items-center justify-center",
              accentClass,
            )}
          >
            <Icon className={cn("size-5", iconClass)} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>

        <StatusDot ok={ok} loading={isRefreshing && !result} />
      </div>

      <div className="relative mt-6">
        <div className="text-4xl sm:text-5xl font-semibold tracking-tight">
          <AnimatedNumber value={value} />
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs">
          {ok && ms != null && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {ms} ms
            </span>
          )}
          {error && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 text-red-300 border border-red-500/20 truncate max-w-full"
              title={error}
            >
              <span className="size-1.5 rounded-full bg-red-400" />
              {error}
            </span>
          )}
          {!result && !isRefreshing && (
            <span className="text-muted-foreground">No data yet</span>
          )}
          {isRefreshing && result && (
            <span className="text-muted-foreground">Refreshing…</span>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusDot({ ok, loading }: { ok: boolean; loading: boolean }) {
  if (loading) {
    return <span className="size-2 rounded-full bg-amber-400 animate-pulse-dot" aria-label="loading" />;
  }
  return (
    <span
      className={cn(
        "size-2 rounded-full",
        ok ? "bg-emerald-400 animate-pulse-dot" : "bg-red-400",
      )}
      aria-label={ok ? "ok" : "error"}
    />
  );
}
