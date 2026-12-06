"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";
import Apearix from "@/components/common/Apearix";
import { cn } from "@/utils/cn";

export interface CookieUser {
  id?: string;
  name?: string;
  username?: string;
  avatar_url?: string | null;
  role?: string;
}

function readRawUserCookie(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("user_data="));
  return match ? match.slice("user_data=".length) : "";
}

function parseUserCookie(raw: string): CookieUser | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as CookieUser;
    return parsed?.id || parsed?.username ? parsed : null;
  } catch {
    return null;
  }
}

const emptySubscribe = () => () => {};

export function useCookieUser(): CookieUser | null {
  const raw = useSyncExternalStore(emptySubscribe, readRawUserCookie, () => "");
  return parseUserCookie(raw);
}

export function DrawNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useCookieUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setMenuOpen(false);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    }
  };

  const isModerator =
    user?.role === "admin" || user?.role === "moderator";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="inline-flex items-center gap-2">
            <Apearix />
            <span className="rounded-full border border-border-accent bg-primary-light px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
              Draw
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <Link
              href="/"
              className={cn(
                "rounded-lg px-3 py-1.5 transition-colors",
                pathname === "/"
                  ? "bg-primary-light text-primary font-semibold"
                  : "text-body hover:text-heading hover:bg-surface-alt",
              )}
            >
              Explore
            </Link>
            <Link
              href="/submit"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors",
                pathname === "/submit"
                  ? "bg-primary-light text-primary font-semibold"
                  : "text-body hover:text-heading hover:bg-surface-alt",
              )}
            >
              <PlusCircle className="h-4 w-4" />
              <span>Submit SVG</span>
            </Link>
            <Link
              href="/saved"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors",
                pathname === "/saved"
                  ? "bg-primary-light text-primary font-semibold"
                  : "text-body hover:text-heading hover:bg-surface-alt",
              )}
            >
              <Bookmark className="h-4 w-4" />
              <span>Saved</span>
            </Link>
            {isModerator && (
              <Link
                href="/admin/moderation"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors",
                  pathname.startsWith("/admin")
                    ? "bg-primary-light text-primary font-semibold"
                    : "text-body hover:text-heading hover:bg-surface-alt",
                )}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Moderation</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-heading hover:border-primary/40 hover:bg-primary-light/40 transition-all"
          >
            <PlusCircle className="h-3.5 w-3.5 text-primary" />
            <span>Contribute</span>
          </Link>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-xs font-semibold text-heading hover:border-primary/40 transition-all"
              >
                {user.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar_url}
                    alt={user.name || "Creator"}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white">
                    {(user.name || user.username || "U").charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[110px] truncate">
                  @{user.username || "creator"}
                </span>
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 rounded-2xl border border-border bg-white p-1.5 shadow-xl"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  {user.username && (
                    <Link
                      href={`/u/${user.username}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-heading hover:bg-surface-alt"
                    >
                      <UserIcon className="h-4 w-4 text-primary" />
                      <span>Creator Profile</span>
                    </Link>
                  )}
                  <Link
                    href="/saved"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-heading hover:bg-surface-alt"
                  >
                    <Bookmark className="h-4 w-4 text-primary" />
                    <span>Saved Illustrations</span>
                  </Link>
                  {isModerator && (
                    <Link
                      href="/admin/moderation"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-heading hover:bg-surface-alt"
                    >
                      <ShieldCheck className="h-4 w-4 text-primary" />
                      <span>Moderation Queue</span>
                    </Link>
                  )}
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover transition-colors shadow-xs"
            >
              Sign in
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden rounded-lg p-2 text-heading hover:bg-surface-alt"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-white px-4 py-4 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-heading hover:bg-surface-alt"
          >
            Explore Gallery
          </Link>
          <Link
            href="/submit"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-heading hover:bg-surface-alt"
          >
            Submit SVG
          </Link>
          <Link
            href="/saved"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-heading hover:bg-surface-alt"
          >
            Saved
          </Link>
          {isModerator && (
            <Link
              href="/admin/moderation"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-primary hover:bg-primary-light"
            >
              Moderation Queue
            </Link>
          )}
          <div className="pt-2 border-t border-border">
            {user ? (
              <div className="flex items-center justify-between">
                <Link
                  href={user.username ? `/u/${user.username}` : "/"}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-heading"
                >
                  @{user.username}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-semibold text-rose-600"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block w-full rounded-xl bg-primary py-2.5 text-center text-sm font-semibold text-white"
              >
                Sign in with GitHub / Google
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
