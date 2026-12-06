"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Heart,
  Image as ImageIcon,
  Moon,
  Sun,
} from "lucide-react";
import { toast } from "sonner";
import { ExportModal } from "@/components/draw/ExportModal";
import { IllustrationCard } from "@/components/draw/IllustrationCard";
import { applyCustomColor } from "@/lib/svg/colorSwap";
import { downloadPng, downloadSvg } from "@/lib/svg/exportCanvas";
import { svgToReactComponent } from "@/lib/svg/svgToJsx";
import {
  recordIllustrationMetric,
  toggleIllustrationLike,
} from "@/lib/services/drawApi";
import {
  DEFAULT_BRAND_COLOR,
  PRESET_BRAND_COLORS,
  useDrawStore,
} from "@/store/useDrawStore";
import type { Illustration } from "@/types/draw";
import { cn } from "@/utils/cn";

interface IllustrationDetailClientProps {
  illustration: Illustration;
  similar: Illustration[];
}

export function IllustrationDetailClient({
  illustration,
  similar,
}: IllustrationDetailClientProps) {
  const { selectedColor, setSelectedColor } = useDrawStore();
  const [localHex, setLocalHex] = useState(
    selectedColor || illustration.dynamic_color_hex || DEFAULT_BRAND_COLOR,
  );
  const [bgMode, setBgMode] = useState<"light" | "dark">("light");
  const [tab, setTab] = useState<"svg" | "jsx" | "download">("svg");
  const [copied, setCopied] = useState<"svg" | "jsx" | null>(null);
  const [pngScale, setPngScale] = useState<1 | 2 | 3 | 4>(2);
  const [liked, setLiked] = useState(illustration.is_liked);
  const [likesCount, setLikesCount] = useState(illustration.likes_count);

  const customizedSvg = useMemo(
    () =>
      applyCustomColor(
        illustration.sanitized_svg,
        illustration.dynamic_color_hex,
        localHex,
      ),
    [illustration.sanitized_svg, illustration.dynamic_color_hex, localHex],
  );

  const jsxCode = useMemo(
    () => svgToReactComponent(customizedSvg, illustration.slug),
    [customizedSvg, illustration.slug],
  );

  const handleCopy = async (kind: "svg" | "jsx") => {
    const content = kind === "svg" ? customizedSvg : jsxCode;
    await navigator.clipboard.writeText(content);
    setCopied(kind);
    toast.success(
      kind === "svg" ? "SVG copied to clipboard!" : "React JSX copied!",
    );
    setTimeout(() => setCopied(null), 1800);
    void recordIllustrationMetric(illustration.id, "copy").catch(() => {});
  };

  const handleDownloadSvg = () => {
    downloadSvg(customizedSvg, illustration.slug);
    toast.success(`Downloaded ${illustration.slug}.svg`);
    void recordIllustrationMetric(illustration.id, "download").catch(() => {});
  };

  const handleDownloadPng = async () => {
    const bg = bgMode === "dark" ? "#0F172A" : null;
    await downloadPng(
      customizedSvg,
      illustration.view_box,
      pngScale,
      bg,
      illustration.slug,
    );
    toast.success(`Exported ${illustration.slug}@${pngScale}x.png`);
    void recordIllustrationMetric(illustration.id, "download").catch(() => {});
  };

  const handleLike = async () => {
    try {
      const res = await toggleIllustrationLike(illustration.id);
      setLiked(res.liked);
      setLikesCount(res.likes_count);
    } catch {
      toast.info("Sign in to save illustrations.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-heading transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Gallery</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Live Interactive Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-3xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-border-accent bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                  {illustration.category.name}
                </span>
                <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold uppercase text-muted">
                  {illustration.style}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setBgMode((m) => (m === "light" ? "dark" : "light"))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-1.5 text-xs font-semibold text-heading"
              >
                {bgMode === "dark" ? (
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

            <div
              className={cn(
                "flex aspect-[4/3] w-full items-center justify-center rounded-2xl border p-8 transition-colors",
                bgMode === "dark"
                  ? "border-white/10 bg-[#0F172A]"
                  : "border-border bg-white",
              )}
            >
              <div
                className="h-full w-full flex items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:h-full [&>svg]:w-auto"
                dangerouslySetInnerHTML={{ __html: customizedSvg }}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={localHex}
                  onChange={(e) => {
                    const hex = e.target.value.toUpperCase();
                    setLocalHex(hex);
                    setSelectedColor(hex);
                  }}
                  aria-label="Customize illustration hex color"
                  className="h-8 w-9 cursor-pointer rounded border border-border bg-white p-0.5"
                />
                {PRESET_BRAND_COLORS.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => {
                      setLocalHex(sw.hex);
                      setSelectedColor(sw.hex);
                    }}
                    className={cn(
                      "h-6 w-6 rounded-full border",
                      localHex.toUpperCase() === sw.hex
                        ? "ring-2 ring-primary ring-offset-2 border-heading"
                        : "border-black/10",
                    )}
                    style={{ backgroundColor: sw.hex }}
                    title={sw.name}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleLike}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold",
                  liked
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-border bg-white text-heading",
                )}
              >
                <Heart className={cn("h-3.5 w-3.5", liked && "fill-current")} />
                <span>{likesCount}</span>
              </button>
            </div>
          </div>

          {/* Author & Tags */}
          <div className="rounded-2xl border border-border bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {illustration.author.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={illustration.author.avatar_url}
                  alt={illustration.author.name}
                  className="h-11 w-11 rounded-full border border-border object-cover"
                />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-light font-bold text-primary">
                  {illustration.author.name.charAt(0)}
                </span>
              )}
              <div>
                <Link
                  href={`/u/${illustration.author.username}`}
                  className="text-sm font-bold text-heading hover:text-primary"
                >
                  {illustration.author.name}
                </Link>
                <p className="text-xs text-muted">
                  @{illustration.author.username} · MIT Open Source
                </p>
              </div>
            </div>

            {illustration.author.github_url && (
              <a
                href={illustration.author.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-heading hover:border-primary/40"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        {/* Right: Info & Export Code Tabs */}
        <div className="lg:col-span-6 flex flex-col">
          <h1 className="text-3xl font-extrabold text-heading">
            {illustration.title}
          </h1>
          {illustration.description && (
            <p className="mt-2 text-sm text-body leading-relaxed">
              {illustration.description}
            </p>
          )}

          {illustration.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {illustration.tags.map((t) => (
                <Link
                  key={t.id}
                  href={`/?tag=${encodeURIComponent(t.slug)}`}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-body hover:border-primary/40 hover:text-primary"
                >
                  #{t.name}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-6 flex items-center gap-1.5 rounded-xl border border-border bg-surface p-1">
            <button
              type="button"
              onClick={() => setTab("svg")}
              className={cn(
                "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold",
                tab === "svg" ? "bg-white text-heading shadow-xs" : "text-muted",
              )}
            >
              <FileCode2 className="h-3.5 w-3.5 text-primary" />
              <span>Copy SVG</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("jsx")}
              className={cn(
                "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold",
                tab === "jsx" ? "bg-white text-heading shadow-xs" : "text-muted",
              )}
            >
              <Code2 className="h-3.5 w-3.5 text-primary" />
              <span>React JSX</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("download")}
              className={cn(
                "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold",
                tab === "download"
                  ? "bg-white text-heading shadow-xs"
                  : "text-muted",
              )}
            >
              <Download className="h-3.5 w-3.5 text-primary" />
              <span>Download</span>
            </button>
          </div>

          <div className="mt-4 flex-1">
            {tab === "svg" && (
              <div className="space-y-3">
                <pre className="h-72 overflow-auto rounded-2xl border border-border bg-[#0F172A] p-4 font-mono text-xs text-gray-200">
                  <code>{customizedSvg}</code>
                </pre>
                <button
                  type="button"
                  onClick={() => handleCopy("svg")}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  {copied === "svg" ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Copied SVG!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Customized SVG</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {tab === "jsx" && (
              <div className="space-y-3">
                <pre className="h-72 overflow-auto rounded-2xl border border-border bg-[#0F172A] p-4 font-mono text-xs text-purple-200">
                  <code>{jsxCode}</code>
                </pre>
                <button
                  type="button"
                  onClick={() => handleCopy("jsx")}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  {copied === "jsx" ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Copied React Component!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy React JSX</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {tab === "download" && (
              <div className="space-y-4 rounded-2xl border border-border bg-surface p-5">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-white text-sm font-semibold text-heading hover:border-primary/40"
                >
                  <Download className="h-4 w-4 text-primary" />
                  <span>Download Optimized .SVG</span>
                </button>

                <div className="border-t border-border pt-4">
                  <p className="text-xs font-semibold text-heading mb-2">
                    Export High-Res PNG ({illustration.view_box})
                  </p>
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {([1, 2, 3, 4] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setPngScale(s)}
                        className={cn(
                          "rounded-xl border py-2 text-xs font-semibold",
                          pngScale === s
                            ? "border-primary bg-primary-light text-primary"
                            : "border-border bg-white text-body",
                        )}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover"
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span>Download @{pngScale}x .PNG</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Similar Illustrations */}
      {similar.length > 0 && (
        <section className="mt-14 border-t border-border pt-10">
          <h2 className="text-xl font-bold text-heading mb-6">
            Similar {illustration.category.name} Illustrations
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item, idx) => (
              <IllustrationCard key={item.id} illustration={item} index={idx} />
            ))}
          </div>
        </section>
      )}

      <ExportModal />
    </div>
  );
}
