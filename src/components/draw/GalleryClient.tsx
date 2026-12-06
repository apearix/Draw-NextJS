"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { fetchPublicFeedClient } from "@/lib/services/drawApi";
import type { DrawCategory, Illustration, PaginationMeta } from "@/types/draw";
import { ColorCustomizerBar } from "./ColorCustomizerBar";
import { ExportModal } from "./ExportModal";
import { IllustrationCard } from "./IllustrationCard";

interface GalleryClientProps {
  initialItems: Illustration[];
  initialMeta: PaginationMeta;
  categories: DrawCategory[];
  initialQuery: {
    q: string;
    category: string;
    style: string;
    tag: string;
    sort: string;
    page: number;
  };
}

export function GalleryClient({
  initialItems,
  initialMeta,
  categories,
  initialQuery,
}: GalleryClientProps) {
  const router = useRouter();
  const [items, setItems] = useState<Illustration[]>(initialItems);
  const [meta, setMeta] = useState<PaginationMeta>(initialMeta);
  const [search, setSearch] = useState(initialQuery.q);
  const [category, setCategory] = useState(initialQuery.category || "all");
  const [style, setStyle] = useState(initialQuery.style || "all");
  const [tag, setTag] = useState(initialQuery.tag || "");
  const [sort, setSort] = useState(initialQuery.sort || "popular");
  const [page, setPage] = useState(initialQuery.page || 1);
  const [loading, setLoading] = useState(false);

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const qs = new URLSearchParams();
        if (search.trim()) qs.set("q", search.trim());
        if (category !== "all") qs.set("category", category);
        if (style !== "all") qs.set("style", style);
        if (tag) qs.set("tag", tag);
        if (sort !== "popular") qs.set("sort", sort);
        if (page > 1) qs.set("page", String(page));

        const nextUrl = qs.toString() ? `/?${qs.toString()}` : "/";
        router.replace(nextUrl, { scroll: false });

        const data = await fetchPublicFeedClient({
          q: search.trim() || undefined,
          category,
          style,
          tag: tag || undefined,
          sort,
          page,
          limit: 24,
        });
        setItems(data.items);
        setMeta(data.meta);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [search, category, style, tag, sort, page, router]);

  const handleResetFilters = () => {
    setSearch("");
    setCategory("all");
    setStyle("all");
    setTag("");
    setSort("popular");
    setPage(1);
  };

  return (
    <>
      <ColorCustomizerBar
        categories={categories}
        search={search}
        activeCategory={category}
        activeStyle={style}
        activeSort={sort}
        onSearchChange={(q) => {
          setSearch(q);
          setPage(1);
        }}
        onCategoryChange={(slug) => {
          setCategory(slug);
          setPage(1);
        }}
        onStyleChange={(nextStyle) => {
          setStyle(nextStyle);
          setPage(1);
        }}
        onSortChange={(nextSort) => {
          setSort(nextSort);
          setPage(1);
        }}
      />

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Active Tag / Count Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted">
            <span>
              Showing <strong className="text-heading">{items.length}</strong> of{" "}
              <strong className="text-heading">{meta.total}</strong> open-source
              illustrations
            </span>
            {tag && (
              <button
                type="button"
                onClick={() => {
                  setTag("");
                  setPage(1);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-semibold text-primary"
              >
                #{tag} ×
              </button>
            )}
          </div>

          {loading && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Updating gallery...
            </span>
          )}
        </div>

        {/* Grid */}
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-surface py-16 px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary mb-4">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-heading">
              No matching illustrations found
            </h3>
            <p className="mt-1 max-w-md text-sm text-body">
              Try adjusting your search keywords, category, or style filter.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item, idx) => (
              <IllustrationCard
                key={item.id}
                illustration={item}
                index={idx}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-heading hover:bg-surface-alt disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-3 text-xs font-medium text-muted">
              Page {meta.page} of {meta.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              className="rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-heading hover:bg-surface-alt disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>

      <ExportModal />
    </>
  );
}
