"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogIn, Loader2 } from "lucide-react";

export default function LoginForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "login failed");
      return;
    }
    startTransition(() => {
      router.replace(redirectTo);
      router.refresh();
    });
  }

  return (
    <div className="w-full max-w-sm">
      <div className="gradient-border p-8">
        <div className="flex flex-col items-center gap-2 mb-6">
          <div className="size-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-fuchsia-500/20 flex items-center justify-center">
            <Lock className="size-5 text-foreground/80" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">Data Load Monitor</h1>
          <p className="text-sm text-muted-foreground">Enter the dashboard password to continue.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="pw" className="sr-only">
              Password
            </label>
            <input
              id="pw"
              type="password"
              autoFocus
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-11 px-4 rounded-lg bg-muted/50 border border-border focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/60 placeholder:text-muted-foreground/60"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending || !password}
            className="w-full h-11 rounded-lg bg-gradient-to-r from-blue-600 to-fuchsia-600 text-white font-medium flex items-center justify-center gap-2 hover:from-blue-500 hover:to-fuchsia-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <LogIn className="size-4" />
            )}
            Sign in
          </button>
        </form>
      </div>
      <p className="text-xs text-muted-foreground text-center mt-4">
        Internal tool · Counts refresh every 5 minutes
      </p>
    </div>
  );
}
