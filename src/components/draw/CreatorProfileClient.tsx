"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Layers,
  XCircle,
} from "lucide-react";
import { useCookieUser } from "@/components/draw/DrawNavbar";
import { ExportModal } from "@/components/draw/ExportModal";
import { IllustrationCard } from "@/components/draw/IllustrationCard";
import { fetchMySubmissions } from "@/lib/services/drawApi";
import type { CreatorProfileResponse, Illustration } from "@/types/draw";
import { cn } from "@/utils/cn";

interface CreatorProfileClientProps {
  profile: CreatorProfileResponse;
}

export function CreatorProfileClient({ profile }: CreatorProfileClientProps) {
  const { user, stats, illustrations } = profile;
  const cookieUser = useCookieUser();
  const isOwner = cookieUser?.username === user.username;
  const [tab, setTab] = useState<"approved" | "submissions">("approved");
  const [mySubmissions, setMySubmissions] = useState<Illustration[]>([]);

  useEffect(() => {
    if (!isOwner) return;
    let cancelled = false;
    void fetchMySubmissions()
      .then((list) => {
        if (!cancelled) setMySubmissions(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOwner]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          {user.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar_url}
              alt={user.name}
              className="h-16 w-16 rounded-2xl border border-border object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </span>
          )}

          <div>
            <h1 className="text-2xl font-extrabold text-heading">{user.name}</h1>
            <p className="text-xs font-semibold text-primary">@{user.username}</p>
            {user.bio && (
              <p className="mt-2 max-w-xl text-sm text-body">{user.bio}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
              {user.github_url && (
                <a
                  href={user.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-heading hover:text-primary"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {user.portfolio_url && (
                <a
                  href={user.portfolio_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-heading hover:text-primary"
                >
                  <span>Portfolio</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="rounded-2xl border border-border bg-white px-4 py-3 text-center">
            <Layers className="mx-auto h-4 w-4 text-primary mb-1" />
            <p className="text-lg font-extrabold text-heading">
              {stats.approved_count}
            </p>
            <p className="text-[11px] text-muted">Approved</p>
          </div>
          <div className="rounded-2xl border border-border bg-white px-4 py-3 text-center">
            <Copy className="mx-auto h-4 w-4 text-primary mb-1" />
            <p className="text-lg font-extrabold text-heading">
              {stats.total_copies}
            </p>
            <p className="text-[11px] text-muted">Copies</p>
          </div>
          <div className="rounded-2xl border border-border bg-white px-4 py-3 text-center">
            <Download className="mx-auto h-4 w-4 text-primary mb-1" />
            <p className="text-lg font-extrabold text-heading">
              {stats.total_downloads}
            </p>
            <p className="text-[11px] text-muted">Downloads</p>
          </div>
        </div>
      </div>

      {isOwner && (
        <div className="mt-6 flex items-center gap-2 border-b border-border pb-3">
          <button
            type="button"
            onClick={() => setTab("approved")}
            className={cn(
              "rounded-xl px-4 py-2 text-xs font-semibold transition-colors",
              tab === "approved"
                ? "bg-primary text-white"
                : "bg-surface text-body hover:text-heading",
            )}
          >
            Published ({illustrations.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("submissions")}
            className={cn(
              "rounded-xl px-4 py-2 text-xs font-semibold transition-colors",
              tab === "submissions"
                ? "bg-primary text-white"
                : "bg-surface text-body hover:text-heading",
            )}
          >
            My Submissions ({mySubmissions.length})
          </button>
          <Link
            href="/submit"
            className="ml-auto rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-primary hover:bg-primary-light"
          >
            + New Upload
          </Link>
        </div>
      )}

      {tab === "approved" ? (
        illustrations.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-border bg-surface py-16 text-center">
            <p className="text-sm font-semibold text-heading">
              No published illustrations yet.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {illustrations.map((item, idx) => (
              <IllustrationCard key={item.id} illustration={item} index={idx} />
            ))}
          </div>
        )
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mySubmissions.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-white p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-heading truncate">
                  {item.title}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase",
                    item.status === "approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : item.status === "rejected"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-700",
                  )}
                >
                  {item.status === "approved" && <CheckCircle2 className="h-3 w-3" />}
                  {item.status === "rejected" && <XCircle className="h-3 w-3" />}
                  {item.status === "pending" && <Clock className="h-3 w-3" />}
                  {item.status}
                </span>
              </div>
              <div
                className="flex aspect-[4/3] items-center justify-center rounded-xl bg-surface p-4 [&>svg]:max-h-full [&>svg]:h-full [&>svg]:w-auto"
                dangerouslySetInnerHTML={{ __html: item.sanitized_svg }}
              />
              {item.status === "rejected" && item.rejection_reason && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  Reason: {item.rejection_reason}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <ExportModal />
    </div>
  );
}
