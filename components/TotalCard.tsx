"use client";

import { Sigma } from "lucide-react";
import { AnimatedNumber } from "./AnimatedNumber";

export function TotalCard({
  total,
  isRefreshing,
}: {
  total: number | null;
  isRefreshing: boolean;
}) {
  return (
    <div className="gradient-border gradient-border-strong p-6 sm:p-7 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/15 via-fuchsia-500/15 to-pink-500/10 pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 size-60 rounded-full blur-3xl bg-fuchsia-500/20 pointer-events-none" />

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-gradient-to-br from-blue-500/30 to-fuchsia-500/30 flex items-center justify-center">
            <Sigma className="size-5 text-white/90" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Combined Total</p>
            <p className="text-xs text-muted-foreground">All three objects</p>
          </div>
        </div>
      </div>

      <div className="relative mt-6">
        <div className="text-4xl sm:text-5xl font-semibold tracking-tight bg-gradient-to-r from-white via-blue-100 to-fuchsia-200 bg-clip-text text-transparent">
          <AnimatedNumber value={total} />
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs">
          {total != null ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-fuchsia-500/10 text-fuchsia-200 border border-fuchsia-500/20">
              <span className="size-1.5 rounded-full bg-fuchsia-300" />
              live sum
            </span>
          ) : (
            <span className="text-muted-foreground">
              {isRefreshing ? "Refreshing…" : "Waiting on all endpoints"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
