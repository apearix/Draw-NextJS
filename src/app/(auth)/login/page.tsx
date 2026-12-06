import { Suspense } from "react";
import type { Metadata } from "next";
import AdminLoginClient from "./client";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to Apearix Draw with GitHub or Google to submit open-source SVG illustrations and save your favorite designs.",
};

export default function AdminLogin() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-surface text-heading">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </main>
      }
    >
      <AdminLoginClient />
    </Suspense>
  );
}
