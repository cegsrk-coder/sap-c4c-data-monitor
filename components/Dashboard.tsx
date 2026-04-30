"use client";

import useSWR from "swr";
import { Building2, RefreshCw, User, LogOut, Activity, Contact, Handshake, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import type { CountsResponse } from "@/app/api/counts/route";
import { CountCard } from "./CountCard";
import { TotalCard } from "./TotalCard";
import { RefreshIndicator } from "./RefreshIndicator";
import { ThemeToggle } from "./ThemeToggle";

const REFRESH_MS = 5 * 60 * 1000;

const fetcher = async (url: string): Promise<CountsResponse> => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    if (res.status === 401) {
      window.location.href = "/login";
    }
    throw new Error(`request failed: ${res.status}`);
  }
  return res.json();
};

export default function Dashboard({ sapHost }: { sapHost: string }) {
  const router = useRouter();
  const { data, error, isLoading, isValidating, mutate } = useSWR<CountsResponse>(
    "/api/counts",
    fetcher,
    {
      refreshInterval: REFRESH_MS,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      keepPreviousData: true,
    },
  );

  const isRefreshing = isLoading || isValidating;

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
            <span>SAP C4C · {sapHost}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
            Data Load Monitor
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Live record counts across customer objects.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => mutate()}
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
