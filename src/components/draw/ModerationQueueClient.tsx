"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { applyCustomColor } from "@/lib/svg/colorSwap";
import {
  fetchModerationQueue,
  updateModerationStatus,
} from "@/lib/services/drawApi";
import { PRESET_BRAND_COLORS } from "@/store/useDrawStore";
import type { Illustration } from "@/types/draw";
import { cn } from "@/utils/cn";

type QueueTab = "pending" | "approved" | "rejected" | "all";

export function ModerationQueueClient() {
  const [statusTab, setStatusTab] = useState<QueueTab>("pending");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<Illustration[]>([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Illustration | null>(null);
  const [previewDark, setPreviewDark] = useState(false);
  const [testHex, setTestHex] = useState<string | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchModerationQueue({
        status: statusTab,
        q: search.trim() || undefined,
      });
      setItems(res.items);
      setCounts(res.counts);
      setSelected((prev) =>
        prev
          ? res.items.find((i) => i.id === prev.id) || res.items[0] || null
          : res.items[0] || null,
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load moderation queue.",
      );
    } finally {
      setLoading(false);
    }
  }, [statusTab, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadQueue();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadQueue]);

  const handleDecision = async (
    id: string,
    decision: "approved" | "rejected",
    reason?: string,
  ) => {
    setActionBusy(true);
    try {
      await updateModerationStatus(id, decision, reason);
      toast.success(
        decision === "approved"
          ? "Illustration approved and published!"
          : "Illustration rejected with feedback.",
      );
      setRejectModalOpen(false);
      setRejectReason("");
      await loadQueue();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-accent bg-primary-light px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Moderation Queue
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-heading">
            Community SVG Review
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or @username..."
              className="h-9 w-60 rounded-xl border border-border bg-white pl-9 pr-3 text-xs"
            />
          </div>
          <Link
            href="/"
            className="rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-heading hover:bg-surface-alt"
          >
            View Live Gallery
          </Link>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "pending", label: "Pending", count: counts.pending },
            { key: "approved", label: "Approved", count: counts.approved },
            { key: "rejected", label: "Rejected", count: counts.rejected },
            { key: "all", label: "All" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusTab(tab.key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all",
              statusTab === tab.key
                ? "bg-primary text-white shadow-xs"
                : "border border-border bg-white text-body hover:text-heading",
            )}
          >
            <span>{tab.label}</span>
            {"count" in tab && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px]",
                  statusTab === tab.key
                    ? "bg-white/20 text-white"
                    : "bg-surface-alt text-heading",
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Main Split Review Workspace */}
      {loading ? (
        <div className="flex items-center justify-center rounded-3xl border border-border bg-white py-20 text-sm text-muted">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
          Loading submissions...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white py-16 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
          <p className="text-base font-bold text-heading">Queue is clear!</p>
          <p className="text-xs text-muted mt-1">
            No illustrations match the current filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left List */}
          <div className="lg:col-span-5 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
            {items.map((item) => {
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelected(item);
                    setTestHex(null);
                  }}
                  className={cn(
                    "w-full text-left flex items-center gap-3 rounded-2xl border p-3 transition-all",
                    active
                      ? "border-primary bg-primary-light/30 shadow-xs"
                      : "border-border bg-white hover:border-primary/40",
                  )}
                >
                  <div
                    className="h-16 w-20 shrink-0 flex items-center justify-center rounded-xl border border-border bg-surface p-2 [&>svg]:max-h-full [&>svg]:max-w-full"
                    dangerouslySetInnerHTML={{ __html: item.sanitized_svg }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-heading">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">
                      @{item.author.username} · {item.category.name} · {item.style}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                          item.status === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : item.status === "rejected"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700",
                        )}
                      >
                        {item.status === "pending" && <Clock className="h-2.5 w-2.5" />}
                        {item.status}
                      </span>
                      <span className="font-mono text-[10px] text-muted">
                        {item.dynamic_color_hex}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Inspector */}
          {selected && (
            <div className="lg:col-span-7 rounded-3xl border border-border bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-heading">
                    {selected.title}
                  </h2>
                  <p className="text-xs text-muted mt-1">
                    Submitted by{" "}
                    <Link
                      href={`/u/${selected.author.username}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      @{selected.author.username}
                    </Link>{" "}
                    · viewBox <span className="font-mono">{selected.view_box}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewDark((d) => !d)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-heading"
                  >
                    {previewDark ? (
                      <>
                        <Sun className="h-3.5 w-3.5 text-amber-500" />
                        <span>Light</span>
                      </>
                    ) : (
                      <>
                        <Moon className="h-3.5 w-3.5 text-primary" />
                        <span>Dark</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Interactive Preview */}
              <div
                className={cn(
                  "flex aspect-[16/10] w-full items-center justify-center rounded-2xl border p-8 transition-colors",
                  previewDark
                    ? "border-white/10 bg-[#0F172A]"
                    : "border-border bg-surface",
                )}
              >
                <div
                  className="h-full w-full flex items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:h-full [&>svg]:w-auto"
                  dangerouslySetInnerHTML={{
                    __html: applyCustomColor(
                      selected.sanitized_svg,
                      selected.dynamic_color_hex,
                      testHex,
                    ),
                  }}
                />
              </div>

              {/* Test Color Swap */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-heading mr-1">
                  Test dynamic swap ({selected.dynamic_color_hex}):
                </span>
                <button
                  type="button"
                  onClick={() => setTestHex(null)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-[11px] font-semibold",
                    !testHex
                      ? "border-heading bg-heading text-white"
                      : "border-border bg-surface text-body",
                  )}
                >
                  Original
                </button>
                {PRESET_BRAND_COLORS.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => setTestHex(sw.hex)}
                    className={cn(
                      "h-6 w-6 rounded-full border",
                      testHex === sw.hex
                        ? "ring-2 ring-primary ring-offset-2 border-heading"
                        : "border-black/10",
                    )}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>

              {/* Raw Sanitized SVG Inspector */}
              <details className="rounded-2xl border border-border bg-surface p-3">
                <summary className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-heading">
                  <Eye className="h-3.5 w-3.5 text-primary" />
                  <span>Inspect Sanitized SVG Source</span>
                </summary>
                <pre className="mt-3 max-h-40 overflow-auto rounded-xl bg-[#0F172A] p-3 font-mono text-[11px] text-gray-200">
                  <code>{selected.sanitized_svg}</code>
                </pre>
              </details>

              {selected.rejection_reason && (
                <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                  Rejection Reason: {selected.rejection_reason}
                </div>
              )}

              {/* Moderation Action Buttons */}
              <div className="flex items-center gap-3 pt-2 border-t border-border">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => handleDecision(selected.id, "approved")}
                  className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Approve & Publish</span>
                </button>

                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => setRejectModalOpen(true)}
                  className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition-colors"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalOpen && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-heading">
                Reject &ldquo;{selected.title}&rdquo;
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="text-muted hover:text-heading"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label htmlFor="reject-reason" className="block">
                Reason for Creator <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="reject-reason"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Broken paths or low-contrast strokes..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-heading"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusy || !rejectReason.trim()}
                onClick={() =>
                  handleDecision(selected.id, "rejected", rejectReason.trim())
                }
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
