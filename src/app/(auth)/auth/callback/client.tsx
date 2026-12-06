"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { getDashboardPathForRole } from "@/lib/auth/routes";

function sanitizeNext(rawNext: string | null): string | null {
  if (!rawNext) return null;
  if (!rawNext.startsWith("/") || rawNext.startsWith("//")) return null;
  return rawNext;
}

export default function OAuthCallbackClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const nextParam = sanitizeNext(searchParams.get("next"));
  const [exchangeError, setExchangeError] = useState<string | null>(null);

  const errorMessage = !code
    ? "Missing OAuth authorization code. Please sign in again."
    : exchangeError;

  useEffect(() => {
    if (!code) return;

    let cancelled = false;

    async function completeExchange() {
      try {
        const res = await fetch("/api/auth/oauth/exchange", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
          credentials: "same-origin",
        });

        const data = (await res.json()) as {
          success?: boolean;
          role?: string;
          message?: string;
        };

        if (!res.ok || !data?.success) {
          throw new Error(data?.message || "OAuth sign-in failed.");
        }

        if (cancelled) return;

        const target =
          nextParam && nextParam !== "/login"
            ? nextParam
            : getDashboardPathForRole(data.role);

        router.replace(target);
        router.refresh();
      } catch (err) {
        if (cancelled) return;
        setExchangeError(
          err instanceof Error ? err.message : "Authentication failed.",
        );
      }
    }

    void completeExchange();

    return () => {
      cancelled = true;
    };
  }, [code, nextParam, router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-surface px-4 font-geist">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 shadow-sm text-center">
        {errorMessage ? (
          <div className="space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-heading">Sign-in interrupted</h1>
            <p className="text-sm text-body">{errorMessage}</p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover transition-colors"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
            <h1 className="text-xl font-bold text-heading">
              Completing sign-in...
            </h1>
            <p className="text-sm text-muted">
              Securing your Apearix Draw session.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
