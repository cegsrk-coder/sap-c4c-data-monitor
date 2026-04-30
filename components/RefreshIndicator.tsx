"use client";

import { useEffect, useState } from "react";

function formatHMS(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatTime(d: Date) {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function RefreshIndicator({
  fetchedAt,
  intervalMs,
  isRefreshing,
}: {
  fetchedAt: string | null;
  intervalMs: number;
  isRefreshing: boolean;
}) {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const fetched = fetchedAt ? new Date(fetchedAt) : null;
  const nextIn = fetched ? fetched.getTime() + intervalMs - now : null;

  return (
    <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="inline-flex items-center gap-1.5">
        <span
          className={
            isRefreshing
              ? "size-1.5 rounded-full bg-amber-400 animate-pulse-dot"
              : "size-1.5 rounded-full bg-emerald-400"
          }
        />
        {fetched ? `Last updated ${formatTime(fetched)}` : "Loading…"}
      </span>
      {nextIn != null && (
        <span>
          Next refresh in <span className="num">{formatHMS(nextIn)}</span>
        </span>
      )}
    </div>
  );
}
