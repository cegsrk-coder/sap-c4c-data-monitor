"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import {
  Building2,
  RefreshCw,
  User,
  LogOut,
  Activity,
  Contact,
  Handshake,
  MapPin,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Ban,
  ChevronDown,
  Users2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { CountsResponse } from "@/app/api/counts/route";
import type { MessagesResponse } from "@/app/api/messages/route";
import type { CountResult } from "@/lib/odata";
import type { MessageCounts, MessageMonitorResult } from "@/lib/soapMonitor";
import { CountCard } from "./CountCard";
import { TotalCard } from "./TotalCard";
import { RefreshIndicator } from "./RefreshIndicator";
import { ThemeToggle } from "./ThemeToggle";

function metricResult(
  mm: MessageMonitorResult | undefined,
  key: keyof MessageCounts,
): CountResult | undefined {
  if (!mm) return undefined;
  if (!mm.ok) return { ok: false, error: mm.error, ms: mm.ms };
  return { ok: true, value: mm.counts[key], ms: mm.ms };
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

const REFRESH_MS = 5 * 60 * 1000;

async function jsonFetcher<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    if (res.status === 401) {
      window.location.href = "/login";
    }
    throw new Error(`request failed: ${res.status}`);
  }
  return res.json();
}

export type EnvironmentOption = { id: string; label: string; host: string };

export default function Dashboard({
  environments,
}: {
  environments: EnvironmentOption[];
}) {
  const router = useRouter();
  const [today] = useState(todayISO);
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [selectedEnvId, setSelectedEnvId] = useState<string>(() => {
    const qa = environments.find((e) => e.id === "qa");
    return qa?.id ?? environments[0]?.id ?? "dev";
  });

  // Hydrate selected env from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("dlm-env");
      if (stored && environments.some((e) => e.id === stored)) {
        setSelectedEnvId(stored);
      }
    } catch {
      // ignore
    }
  }, [environments]);

  function changeEnv(id: string) {
    setSelectedEnvId(id);
    try {
      localStorage.setItem("dlm-env", id);
    } catch {
      // ignore
    }
  }

  const selectedEnv =
    environments.find((e) => e.id === selectedEnvId) ?? environments[0];

  const counts = useSWR<CountsResponse>(
    `/api/counts?env=${selectedEnvId}`,
    jsonFetcher,
    {
      refreshInterval: REFRESH_MS,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      keepPreviousData: true,
    },
  );

  const messages = useSWR<MessagesResponse>(
    `/api/messages?env=${selectedEnvId}&date=${selectedDate}`,
    jsonFetcher,
    {
      refreshInterval: REFRESH_MS,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      keepPreviousData: true,
    },
  );

  const data = counts.data;
  const error = counts.error;
  const isRefreshing =
    counts.isLoading ||
    counts.isValidating ||
    messages.isLoading ||
    messages.isValidating;

  function refreshAll() {
    counts.mutate();
    messages.mutate();
  }

  const isToday = selectedDate === today;

  async function logout() {
    await fetch("/api/auth", { method: "DELETE" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12">
      <header className="flex flex-wrap items-start justify-between gap-4 mb-8 sm:mb-10">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground mb-1">
            <Activity className="size-3.5" />
            <span>
              SAP C4C ·{" "}
              <span className="text-foreground/80">
                {selectedEnv?.label ?? "—"}
              </span>{" "}
              · {selectedEnv?.host ?? "—"}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
            Data Load Monitor
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Live record counts across customer objects.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {environments.length > 1 && (
            <label className="relative">
              <span className="sr-only">Environment</span>
              <select
                value={selectedEnvId}
                onChange={(e) => changeEnv(e.target.value)}
                className="h-9 pl-3 pr-8 rounded-lg border border-border bg-card/50 hover:bg-accent text-sm text-foreground appearance-none cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/60"
                aria-label="Select environment"
              >
                {environments.map((envOpt) => (
                  <option key={envOpt.id} value={envOpt.id}>
                    {envOpt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="size-4 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            </label>
          )}
          <ThemeToggle />
          <button
            type="button"
            onClick={refreshAll}
            disabled={isRefreshing}
            className="h-9 px-3 rounded-lg border border-border bg-card/50 hover:bg-accent flex items-center gap-2 text-sm transition-colors disabled:opacity-50"
            title="Refresh now"
          >
            <RefreshCw
              className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="h-9 px-3 rounded-lg border border-border bg-card/50 hover:bg-accent flex items-center gap-2 text-sm transition-colors"
            title="Sign out"
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <div className="mb-6">
        <RefreshIndicator
          fetchedAt={data?.fetchedAt ?? null}
          intervalMs={REFRESH_MS}
          isRefreshing={isRefreshing}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <CountCard
          label="Individual Customers"
          description="IndividualCustomerCollection"
          icon={User}
          result={data?.individual}
          isRefreshing={isRefreshing}
          accentClass="from-blue-500/25 to-cyan-500/10"
          iconClass="text-blue-300"
        />
        <CountCard
          label="Corporate Accounts"
          description="CorporateAccountCollection"
          icon={Building2}
          result={data?.corporate}
          isRefreshing={isRefreshing}
          accentClass="from-fuchsia-500/25 to-pink-500/10"
          iconClass="text-fuchsia-300"
        />
        <CountCard
          label="Contacts"
          description="ContactCollection"
          icon={Contact}
          result={data?.contact}
          isRefreshing={isRefreshing}
          accentClass="from-emerald-500/25 to-teal-500/10"
          iconClass="text-emerald-300"
        />
        <TotalCard total={data?.total ?? null} isRefreshing={isRefreshing} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-4 sm:mt-5">
        <CountCard
          label="Contract Accounts"
          description="UtilitiesBusinessAgreementCollection"
          icon={Handshake}
          result={data?.businessAgreement}
          isRefreshing={isRefreshing}
          accentClass="from-amber-500/25 to-orange-500/10"
          iconClass="text-amber-300"
        />
        <CountCard
          label="Premises"
          description="InstallationPointCollection"
          icon={MapPin}
          result={data?.installationPoint}
          isRefreshing={isRefreshing}
          accentClass="from-violet-500/25 to-indigo-500/10"
          iconClass="text-violet-300"
        />
        <CountCard
          label="BP Relationships"
          description="BusinessPartnerRelationshipCollection"
          icon={Users2}
          result={data?.businessPartnerRelationship}
          isRefreshing={isRefreshing}
          accentClass="from-sky-500/25 to-cyan-500/10"
          iconClass="text-sky-300"
        />
      </div>

      <div className="mt-8 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground">
          Web Service Monitor
        </h2>
        <div className="flex items-center gap-2">
          {isToday && (
            <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              Today
            </span>
          )}
          <input
            type="date"
            value={selectedDate}
            max={today}
            onChange={(e) => setSelectedDate(e.target.value || today)}
            className="dlm-date h-8 px-2 rounded-md bg-card/60 border border-border text-xs text-foreground num hover:bg-accent focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/60"
            aria-label="Select date for Web Service Monitor"
          />
          {!isToday && (
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
              title="Reset to today"
            >
              Today
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
        <CountCard
          label="Application Errors"
          description="ApplicationErrorCount"
          icon={AlertTriangle}
          result={metricResult(messages.data?.result, "applicationError")}
          isRefreshing={messages.isLoading || messages.isValidating}
          accentClass="from-red-500/25 to-rose-500/10"
          iconClass="text-red-300"
        />
        <CountCard
          label="System Errors"
          description="SystemErrorCount"
          icon={ShieldAlert}
          result={metricResult(messages.data?.result, "systemError")}
          isRefreshing={messages.isLoading || messages.isValidating}
          accentClass="from-rose-500/25 to-pink-500/10"
          iconClass="text-rose-300"
        />
        <CountCard
          label="Success"
          description="SuccessMessageCount"
          icon={CheckCircle2}
          result={metricResult(messages.data?.result, "success")}
          isRefreshing={messages.isLoading || messages.isValidating}
          accentClass="from-emerald-500/25 to-teal-500/10"
          iconClass="text-emerald-300"
        />
        <CountCard
          label="Waiting"
          description="WaitingMessageCount"
          icon={Clock}
          result={metricResult(messages.data?.result, "waiting")}
          isRefreshing={messages.isLoading || messages.isValidating}
          accentClass="from-amber-500/25 to-orange-500/10"
          iconClass="text-amber-300"
        />
        <CountCard
          label="Cancelled"
          description="CancelledMessageCount"
          icon={Ban}
          result={metricResult(messages.data?.result, "cancelled")}
          isRefreshing={messages.isLoading || messages.isValidating}
          accentClass="from-slate-500/25 to-zinc-500/10"
          iconClass="text-slate-300"
        />
      </div>

      {error && !data && (
        <div className="mt-6 p-4 rounded-lg border border-red-500/30 bg-red-500/5 text-sm text-red-300">
          Failed to load counts. Check that the server has valid SAP credentials in its environment.
        </div>
      )}

      <footer className="mt-12 text-center text-xs text-muted-foreground">
        Auto-refreshes every 5 minutes · Data sourced server-side via OData $count
      </footer>
    </main>
  );
}
