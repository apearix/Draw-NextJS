"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Moon, Palette, RotateCcw, Search, Sun } from "lucide-react";
import {
  DEFAULT_BRAND_COLOR,
  PRESET_BRAND_COLORS,
  useDrawStore,
} from "@/store/useDrawStore";
import { normalizeHex } from "@/lib/svg/colorSwap";
import type { DrawCategory } from "@/types/draw";
import { cn } from "@/utils/cn";

interface ColorCustomizerBarProps {
  categories: DrawCategory[];
  search: string;
  activeCategory: string;
  activeStyle: string;
  activeSort: string;
  onSearchChange: (q: string) => void;
  onCategoryChange: (slug: string) => void;
  onStyleChange: (style: string) => void;
  onSortChange: (sort: string) => void;
}

export function ColorCustomizerBar({
  categories,
  search,
  activeCategory,
  activeStyle,
  activeSort,
  onSearchChange,
  onCategoryChange,
  onStyleChange,
  onSortChange,
}: ColorCustomizerBarProps) {
  const {
    selectedColor,
    globalBgMode,
    setSelectedColor,
    resetColor,
    toggleGlobalBgMode,
  } = useDrawStore();

  const currentHex = selectedColor || DEFAULT_BRAND_COLOR;
  const [draftHex, setDraftHex] = useState<string | null>(null);
  const displayedHex = draftHex ?? currentHex;

  const handleHexTyping = (value: string) => {
    setDraftHex(value);
    const normalized = normalizeHex(value);
    if (normalized) {
      setSelectedColor(normalized);
      setDraftHex(null);
    }
  };

  return (
    <section
      aria-label="Live Theme and Filter Customizer"
      className="sticky top-16 z-30 border-b border-border bg-white/95 backdrop-blur-xl shadow-[0_4px_24px_-12px_rgba(17,24,39,0.08)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-2.5 py-1.5">
              <Palette className="h-4 w-4 text-primary shrink-0" />
              <label
                htmlFor="global-color-picker"
                className="mb-0 text-xs font-semibold text-heading whitespace-nowrap"
              >
                Brand Color
              </label>
              <input
                id="global-color-picker"
                type="color"
                value={currentHex}
                onChange={(e) => {
                  setDraftHex(null);
                  setSelectedColor(e.target.value.toUpperCase());
                }}
                aria-label="Pick global illustration brand color"
                className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <input
                type="text"
                value={displayedHex}
                onChange={(e) => handleHexTyping(e.target.value)}
                onBlur={() => setDraftHex(null)}
                maxLength={7}
                aria-label="Hex color code"
                className="w-20 border-0 bg-transparent px-1 py-0 font-mono text-xs font-semibold uppercase text-heading focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Preset brand colors">
              {PRESET_BRAND_COLORS.map((swatch) => {
                const isSelected = currentHex.toUpperCase() === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={`${swatch.name} (${swatch.hex})`}
                    onClick={() => {
                      setDraftHex(null);
                      setSelectedColor(swatch.hex);
                    }}
                    className={cn(
                      "relative h-7 w-7 rounded-full border transition-transform hover:scale-110",
                      isSelected ? "border-heading scale-105" : "border-black/10",
                    )}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="activeColorSwatch"
                        className="absolute -inset-1 rounded-full border-2 border-primary"
                        transition={{ type: "spring", stiffness: 500, damping: 32 }}
                      />
                    )}
                  </button>
                );
              })}

              {selectedColor && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftHex(null);
                    resetColor();
                  }}
                  title="Reset to original illustration colors"
                  className="ml-1 inline-flex items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-medium text-body hover:text-heading hover:bg-surface-alt transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px] sm:w-60 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search 404, startup, AI..."
                aria-label="Search illustrations"
                className="h-9 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-xs text-heading placeholder:text-muted focus:border-primary focus:bg-white"
              />
            </div>

            <select
              value={activeStyle}
              onChange={(e) => onStyleChange(e.target.value)}
              aria-label="Filter by illustration style"
              className="h-9 w-auto rounded-xl border border-border bg-surface px-3 py-1 text-xs font-medium text-heading"
            >
              <option value="all">All Styles</option>
              <option value="flat">Flat</option>
              <option value="outline">Outline</option>
              <option value="duotone">Duotone</option>
              <option value="isometric">Isometric</option>
            </select>

            <select
              value={activeSort}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort illustrations"
              className="h-9 w-auto rounded-xl border border-border bg-surface px-3 py-1 text-xs font-medium text-heading"
            >
              <option value="popular">Popular</option>
              <option value="newest">Newest</option>
              <option value="most_copied">Most Copied</option>
              <option value="most_liked">Most Saved</option>
            </select>

            <button
              type="button"
              onClick={toggleGlobalBgMode}
              title={
                globalBgMode === "light"
                  ? "Preview cards on dark canvas"
                  : "Preview cards on light canvas"
              }
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors",
                globalBgMode === "dark"
                  ? "border-heading bg-heading text-white"
                  : "border-border bg-surface text-heading hover:bg-surface-alt",
              )}
            >
              {globalBgMode === "dark" ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#A78BFA]" />
                  <span className="hidden sm:inline">Dark Preview</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Light Preview</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => onCategoryChange("all")}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
              activeCategory === "all"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface-alt text-body hover:text-heading hover:bg-border/60",
            )}
          >
            All Illustrations
          </button>

          {categories.map((cat) => {
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.slug)}
                className={cn(
                  "shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "bg-surface-alt text-body hover:text-heading hover:bg-border/60",
                )}
              >
                <span>{cat.name}</span>
                {typeof cat.illustrations_count === "number" && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.2 text-[10px]",
                      active ? "bg-white/20 text-white" : "bg-white text-muted",
                    )}
                  >
                    {cat.illustrations_count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
