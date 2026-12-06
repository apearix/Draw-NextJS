"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import { markActivity } from "@/lib/auth/inactivity";
import { getDashboardPathForRole } from "@/lib/auth/routes";
import toast from "react-hot-toast";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Apearix from "@/components/common/Apearix";

interface LoginResponse {
  status?: string;
  success?: boolean;
  message?: string;
  role?: string;
  user?: {
    role?: string;
    username?: string;
    name?: string;
  };
}

async function readJsonResponse(
  response: Response,
): Promise<LoginResponse | null> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as LoginResponse;
  } catch {
    return null;
  }
}

function GitHubIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export default function AdminLoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const safeNext =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/";
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(urlError);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleOAuth = (provider: "github" | "google") => {
    window.location.href = `/api/auth/oauth/${provider}?next=${encodeURIComponent(safeNext)}`;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await readJsonResponse(response);

      if (!response.ok || !data || data.status === "error") {
        const message =
          data?.message || "Invalid credentials. Please try again.";
        toast.error(message);
        setError(message);
        return;
      }

      const role = data.role || data.user?.role || "user";
      markActivity();
      toast.success("Signed in successfully.");

      const destination =
        safeNext !== "/" ? safeNext : getDashboardPathForRole(role);
      router.replace(destination);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      toast.error(msg);
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="h-screen w-full flex overflow-hidden bg-background font-geist select-none">
      {/* LEFT SECTION — Branded Visual */}
      <section className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-footer text-white overflow-hidden border-r border-border-subtle">
        <div
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-40"
          style={{
            background: "radial-gradient(circle, #6D28F5 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-120 h-120 rounded-full blur-3xl pointer-events-none opacity-25"
          style={{
            background: "radial-gradient(circle, #5B21E6 0%, transparent 70%)",
          }}
        />

        <Link href="/" className="relative z-10 inline-flex items-center gap-2.5 w-fit">
          <span className="inline-flex items-center justify-center rounded-xl bg-white/10 p-2 backdrop-blur-sm border border-white/10">
            <Sparkles className="h-5 w-5 text-[#C4B5FD]" />
          </span>
          <span className="font-jakarta text-2xl font-bold tracking-tight text-white">
            Apearix <span className="text-[#A78BFA]">Draw</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-xl my-auto">
          <h1 className="text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-[1.12]">
            Open-source SVGs that match your brand in one click.
          </h1>
          <p className="mt-4 text-sm xl:text-base text-gray-300 font-normal leading-relaxed">
            Sign in to contribute sanitized, color-customizable illustrations to the community library, bookmark your favorites, and build your creator profile.
          </p>
        </div>

        <div className="relative z-10 text-sm text-gray-400 flex items-center justify-between">
          <p>© {new Date().getFullYear()} Apearix Draw · MIT Open Source</p>
        </div>
      </section>

      {/* RIGHT SECTION — OAuth & Credentials */}
      <section className="w-full lg:w-1/2 h-full flex flex-col justify-between px-6 sm:px-12 xl:px-20 py-8 bg-surface-alt overflow-y-auto">
        <div className="hidden lg:block w-full h-2" />

        <div className="flex lg:hidden items-center justify-between pb-6">
          <Link href="/" className="inline-flex items-center">
            <Apearix />
          </Link>
        </div>

        <div className="w-full max-w-105 mx-auto my-auto">
          <div className="mb-7">
            <h2 className="text-3xl font-semibold tracking-tight text-heading">
              Sign in to Apearix Draw
            </h2>
            <p className="text-body mt-1.5 font-normal text-sm">
              Connect your GitHub or Google account to upload and save SVGs.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary OAuth Actions */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleOAuth("github")}
              className="w-full h-11 rounded-xl bg-heading text-white hover:bg-black font-medium text-sm flex items-center justify-center gap-2.5 transition-all shadow-sm"
            >
              <GitHubIcon />
              <span>Continue with GitHub</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth("google")}
              className="w-full h-11 rounded-xl bg-white text-heading border border-border hover:bg-surface font-medium text-sm flex items-center justify-center gap-2.5 transition-all shadow-xs"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-wider">
              <span className="bg-surface-alt px-3 text-muted">
                or email sign in
              </span>
            </div>
          </div>

          {/* Local / Admin Email Form */}
          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <div>
              <label htmlFor="email" className="block">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-heading mb-1"
              >
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 h-11 bg-primary hover:bg-primary-hover active:scale-[0.99] text-white font-medium text-sm rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-70 disabled:pointer-events-none"
              style={{ transitionTimingFunction: "var(--ease-smooth)" }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign in with Email</span>
              )}
            </button>
          </form>
        </div>

        <div className="w-full text-center text-sm text-muted pt-6">
          <Link href="/" className="hover:text-heading transition-colors">
            ← Back to Apearix Draw Gallery
          </Link>
        </div>
      </section>
    </main>
  );
}
