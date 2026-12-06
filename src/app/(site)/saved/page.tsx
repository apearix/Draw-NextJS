"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Loader2 } from "lucide-react";
import { ExportModal } from "@/components/draw/ExportModal";
import { IllustrationCard } from "@/components/draw/IllustrationCard";
import { fetchMyLikes } from "@/lib/services/drawApi";
import type { Illustration } from "@/types/draw";

export default function SavedPage() {
  const [items, setItems] = useState<Illustration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchMyLikes()
      .then((res) => setItems(res.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border-accent bg-primary-light px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
          <Bookmark className="h-3.5 w-3.5" />
          Personal Collection
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-heading">
          Saved Illustrations
        </h1>
        <p className="mt-1 text-sm text-body">
          Your bookmarked SVG assets — ready to customize and export anytime.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-muted">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
          Loading your saved collection...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-surface py-16 text-center">
          <p className="text-base font-bold text-heading">
            No saved illustrations yet
          </p>
          <p className="mt-1 text-sm text-body">
            Click the heart icon on any card in the gallery to save it here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            Explore Gallery
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item, idx) => (
            <IllustrationCard key={item.id} illustration={item} index={idx} />
          ))}
        </div>
      )}

      <ExportModal />
    </div>
  );
}
