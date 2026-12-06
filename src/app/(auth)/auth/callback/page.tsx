import { Suspense } from "react";
import OAuthCallbackClient from "./client";

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-surface text-heading font-geist">
          <div className="rounded-2xl border border-border bg-white p-8 shadow-sm text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm font-medium">Signing you into Apearix Draw...</p>
          </div>
        </main>
      }
    >
      <OAuthCallbackClient />
    </Suspense>
  );
}
