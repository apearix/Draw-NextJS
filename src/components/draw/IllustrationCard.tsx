"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  Heart,
  Maximize2,
  Moon,
  Sun,
} from "lucide-react";
import { toast } from "sonner";
import { applyCustomColor } from "@/lib/svg/colorSwap";
import {
  recordIllustrationMetric,
  toggleIllustrationLike,
} from "@/lib/services/drawApi";
import { useDrawStore } from "@/store/useDrawStore";
import type { Illustration } from "@/types/draw";
import { cn } from "@/utils/cn";

interface IllustrationCardProps {
  illustration: Illustration;
  index?: number;
}

export function IllustrationCard({
  illustration,
  index = 0,
}: IllustrationCardProps) {
  const router = useRouter();
  const { selectedColor, globalBgMode, openExportModal } = useDrawStore();

  const [cardBgOverride, setCardBgOverride] = useState<"light" | "dark" | null>(
    null,
  );
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(illustration.is_liked);
  const [likesCount, setLikesCount] = useState(illustration.likes_count);
  const [copiesCount, setCopiesCount] = useState(illustration.copies_count);

  const bgMode = cardBgOverride ?? globalBgMode;
  const isDark = bgMode === "dark";

  const customizedSvg = useMemo(
    () =>
      applyCustomColor(
        illustration.sanitized_svg,
        illustration.dynamic_color_hex,
        selectedColor,
      ),
    [
      illustration.sanitized_svg,
      illustration.dynamic_color_hex,
      selectedColor,
    ],
  );

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(customizedSvg);
      setCopied(true);
      setCopiesCount((c) => c + 1);
      toast.success(`Copied "${illustration.title}" SVG!`);
      setTimeout(() => setCopied(false), 1800);
      void recordIllustrationMetric(illustration.id, "copy").catch(() => {});
    } catch {
      toast.error("Clipboard access failed.");
    }
  };

  const handleToggleLike = async () => {
    const prevLiked = liked;
    const prevCount = likesCount;
    setLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await toggleIllustrationLike(illustration.id);
      setLiked(res.liked);
      setLikesCount(res.likes_count);
    } catch (err) {
      setLiked(prevLiked);
      setLikesCount(prevCount);
      const msg = err instanceof Error ? err.message : "";
      if (msg.toLowerCase().includes("unauthorized") || msg.toLowerCase().includes("session")) {
        toast.info("Sign in to bookmark illustrations.");
        router.push(`/login?next=${encodeURIComponent("/")}`);
      } else {
        toast.error("Could not update bookmark.");
      }
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.025, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-border-accent hover:shadow-[0_14px_34px_-12px_rgba(109,40,245,0.16)]"
    >
      {/* Preview Box */}
      <div
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center p-5 transition-colors duration-300",
          isDark ? "bg-[#0F172A]" : "bg-[#FAFAFC]",
        )}
        style={
          isDark
            ? {
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
                backgroundSize: "14px 14px",
              }
            : {
                backgroundImage:
                  "radial-gradient(rgba(17,24,39,0.06) 1px, transparent 1px)",
                backgroundSize: "14px 14px",
              }
        }
      >
        {/* Top-Left Style Pill */}
        <span
          className={cn(
            "absolute left-3 top-3 z-10 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border",
            isDark
              ? "border-white/15 bg-white/10 text-gray-200"
              : "border-border bg-white/90 text-muted",
          )}
        >
          {illustration.style}
        </span>

        {/* Top-Right Per-Card Light/Dark Toggle */}
        <button
          type="button"
          onClick={() => setCardBgOverride(isDark ? "light" : "dark")}
          title={isDark ? "Switch preview to Light" : "Switch preview to Dark"}
          aria-label="Toggle light or dark preview"
          className={cn(
            "absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border transition-all",
            isDark
              ? "border-white/15 bg-white/10 text-amber-300 hover:bg-white/20"
              : "border-border bg-white/90 text-muted hover:text-heading",
          )}
        >
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        {/* Sanitized Inline SVG */}
        <div
          onClick={() => openExportModal(illustration)}
          className="h-full w-full cursor-pointer flex items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:h-full [&>svg]:w-auto transition-transform duration-300 group-hover:scale-[1.03]"
          dangerouslySetInnerHTML={{ __html: customizedSvg }}
        />

        {/* Hover Actions (2 Crisp Actions: Copy SVG & Inspect/Export) */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-center gap-2 opacity-0 translate-y-1.5 transition-all duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0">
          <button
            type="button"
            onClick={handleCopySvg}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-primary/25 hover:bg-primary-hover active:scale-95 transition-all"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy SVG</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => openExportModal(illustration)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-heading shadow-md hover:border-primary/40 hover:text-primary active:scale-95 transition-all"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Card Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-border/70 px-4 py-3">
        <div className="min-w-0">
          <Link
            href={`/illustrations/${illustration.slug}`}
            className="block truncate text-sm font-semibold text-heading hover:text-primary transition-colors"
          >
            {illustration.title}
          </Link>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted">
            <span className="truncate">{illustration.category.name}</span>
            <span>·</span>
            <Link
              href={`/u/${illustration.author.username}`}
              className="truncate hover:text-heading transition-colors"
            >
              @{illustration.author.username}
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            title="Total copies & downloads"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-muted"
          >
            <Download className="h-3 w-3" />
            {copiesCount + illustration.downloads_count}
          </span>

          <button
            type="button"
            onClick={handleToggleLike}
            aria-label={liked ? "Remove bookmark" : "Bookmark illustration"}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors",
              liked
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-border bg-surface text-muted hover:text-heading",
            )}
          >
            <Heart className={cn("h-3 w-3", liked && "fill-current")} />
            <span>{likesCount}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
