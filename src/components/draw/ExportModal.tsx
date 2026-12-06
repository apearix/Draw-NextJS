"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Image as ImageIcon,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { applyCustomColor } from "@/lib/svg/colorSwap";
import { downloadPng, downloadSvg } from "@/lib/svg/exportCanvas";
import { svgToReactComponent } from "@/lib/svg/svgToJsx";
import { recordIllustrationMetric } from "@/lib/services/drawApi";
import {
  DEFAULT_BRAND_COLOR,
  PRESET_BRAND_COLORS,
  useDrawStore,
} from "@/store/useDrawStore";
import type { Illustration } from "@/types/draw";
import { cn } from "@/utils/cn";

type ExportTab = "svg" | "jsx" | "download";
type PngBgMode = "transparent" | "light" | "dark";

interface ExportModalContentProps {
  illustration: Illustration;
  initialHex: string;
  initialBgMode: "light" | "dark";
  onApplyGlobalColor: (hex: string) => void;
  onClose: () => void;
}

function ExportModalContent({
  illustration,
  initialHex,
  initialBgMode,
  onApplyGlobalColor,
  onClose,
}: ExportModalContentProps) {
  const [activeTab, setActiveTab] = useState<ExportTab>("svg");
  const [previewMode, setPreviewMode] = useState<"light" | "dark">(initialBgMode);
  const [modalHex, setModalHex] = useState<string>(initialHex);
  const [copiedType, setCopiedType] = useState<"svg" | "jsx" | null>(null);
  const [pngScale, setPngScale] = useState<1 | 2 | 3 | 4>(2);
  const [pngBgMode, setPngBgMode] = useState<PngBgMode>("transparent");
  const [downloadingPng, setDownloadingPng] = useState(false);

  const customizedSvg = useMemo(
    () =>
      applyCustomColor(
        illustration.sanitized_svg,
        illustration.dynamic_color_hex,
        modalHex,
      ),
    [illustration, modalHex],
  );

  const jsxCode = useMemo(
    () => svgToReactComponent(customizedSvg, illustration.slug),
    [customizedSvg, illustration.slug],
  );

  const handleCopy = async (kind: "svg" | "jsx") => {
    const content = kind === "svg" ? customizedSvg : jsxCode;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedType(kind);
      toast.success(
        kind === "svg"
          ? "Optimized SVG copied to clipboard!"
          : "React JSX component copied to clipboard!",
      );
      setTimeout(() => setCopiedType(null), 2000);
      void recordIllustrationMetric(illustration.id, "copy").catch(() => {});
    } catch {
      toast.error("Could not write to clipboard.");
    }
  };

  const handleDownloadSvg = () => {
    downloadSvg(customizedSvg, illustration.slug);
    toast.success(`Downloaded ${illustration.slug}.svg`);
    void recordIllustrationMetric(illustration.id, "download").catch(() => {});
  };

  const handleDownloadPng = async () => {
    setDownloadingPng(true);
    try {
      const bg =
        pngBgMode === "transparent"
          ? null
          : pngBgMode === "light"
            ? "#FFFFFF"
            : "#0F172A";
      await downloadPng(
        customizedSvg,
        illustration.view_box,
        pngScale,
        bg,
        illustration.slug,
      );
      toast.success(`Exported ${illustration.slug}@${pngScale}x.png`);
      void recordIllustrationMetric(illustration.id, "download").catch(
        () => {},
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to export PNG.",
      );
    } finally {
      setDownloadingPng(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 12 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-label={`Export ${illustration.title}`}
      className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-border bg-white shadow-2xl lg:grid-cols-12"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close export modal"
        className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-muted hover:text-heading transition-colors"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex flex-col justify-between border-b border-border bg-surface p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center justify-between gap-2 pr-10 lg:pr-0">
            <span className="rounded-full border border-border-accent bg-primary-light px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
              {illustration.category.name} · {illustration.style}
            </span>
            <button
              type="button"
              onClick={() =>
                setPreviewMode((m) => (m === "light" ? "dark" : "light"))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1 text-xs font-medium text-heading hover:bg-surface-alt"
            >
              {previewMode === "dark" ? (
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
              "mt-4 flex aspect-[4/3] w-full items-center justify-center rounded-2xl border p-6 transition-colors",
              previewMode === "dark"
                ? "border-white/10 bg-[#0F172A]"
                : "border-border bg-white",
            )}
          >
            <div
              className="h-full w-full flex items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:h-full [&>svg]:w-auto"
              dangerouslySetInnerHTML={{ __html: customizedSvg }}
            />
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-heading">Live Color Swap</span>
              <button
                type="button"
                onClick={() => onApplyGlobalColor(modalHex)}
                className="font-medium text-primary hover:underline"
              >
                Apply to entire gallery
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="color"
                value={modalHex}
                onChange={(e) => setModalHex(e.target.value.toUpperCase())}
                aria-label="Modal brand color picker"
                className="h-7 w-8 cursor-pointer rounded border border-border bg-white p-0.5"
              />
              {PRESET_BRAND_COLORS.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => setModalHex(swatch.hex)}
                  title={swatch.name}
                  className={cn(
                    "h-6 w-6 rounded-full border transition-transform hover:scale-110",
                    modalHex.toUpperCase() === swatch.hex
                      ? "ring-2 ring-primary ring-offset-2 border-heading"
                      : "border-black/10",
                  )}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
          <span>
            By{" "}
            <Link
              href={`/u/${illustration.author.username}`}
              onClick={onClose}
              className="font-semibold text-heading hover:text-primary"
            >
              @{illustration.author.username}
            </Link>
          </span>
          <Link
            href={`/illustrations/${illustration.slug}`}
            onClick={onClose}
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            <span>Full page</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="flex flex-col p-6 lg:col-span-7">
        <div className="pr-10">
          <h2 className="text-xl font-bold text-heading">
            {illustration.title}
          </h2>
          {illustration.description && (
            <p className="mt-1 text-xs text-body">{illustration.description}</p>
          )}
        </div>

        <div className="mt-5 flex items-center gap-1.5 rounded-xl border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => setActiveTab("svg")}
            className={cn(
              "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all",
              activeTab === "svg"
                ? "bg-white text-heading shadow-xs"
                : "text-muted hover:text-heading",
            )}
          >
            <FileCode2 className="h-3.5 w-3.5 text-primary" />
            <span>Copy SVG</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("jsx")}
            className={cn(
              "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all",
              activeTab === "jsx"
                ? "bg-white text-heading shadow-xs"
                : "text-muted hover:text-heading",
            )}
          >
            <Code2 className="h-3.5 w-3.5 text-primary" />
            <span>React JSX</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("download")}
            className={cn(
              "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all",
              activeTab === "download"
                ? "bg-white text-heading shadow-xs"
                : "text-muted hover:text-heading",
            )}
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            <span>Download</span>
          </button>
        </div>

        <div className="mt-4 flex-1 flex flex-col">
          {activeTab === "svg" && (
            <div className="flex flex-1 flex-col gap-3">
              <pre className="h-64 w-full overflow-auto rounded-2xl border border-border bg-[#0F172A] p-4 font-mono text-[11px] leading-relaxed text-gray-200">
                <code>{customizedSvg}</code>
              </pre>
              <button
                type="button"
                onClick={() => handleCopy("svg")}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover transition-colors"
              >
                {copiedType === "svg" ? (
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

          {activeTab === "jsx" && (
            <div className="flex flex-1 flex-col gap-3">
              <pre className="h-64 w-full overflow-auto rounded-2xl border border-border bg-[#0F172A] p-4 font-mono text-[11px] leading-relaxed text-purple-200">
                <code>{jsxCode}</code>
              </pre>
              <button
                type="button"
                onClick={() => handleCopy("jsx")}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover transition-colors"
              >
                {copiedType === "jsx" ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied React Component!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy React / Next.js JSX</span>
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === "download" && (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <div className="space-y-4 rounded-2xl border border-border bg-surface p-4">
                <div>
                  <p className="text-xs font-semibold text-heading">
                    Vector Export (.SVG)
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Infinite resolution, SVGO-optimized, includes your{" "}
                    <span className="font-mono font-semibold text-heading">
                      {modalHex}
                    </span>{" "}
                    color.
                  </p>
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border bg-white text-xs font-semibold text-heading hover:border-primary/40 hover:text-primary transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download .SVG</span>
                  </button>
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-heading">
                      High-Resolution PNG (Canvas)
                    </p>
                    <span className="font-mono text-[11px] text-muted">
                      viewBox: {illustration.view_box}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {([1, 2, 3, 4] as const).map((scale) => (
                      <button
                        key={scale}
                        type="button"
                        onClick={() => setPngScale(scale)}
                        className={cn(
                          "rounded-xl border py-2 text-xs font-semibold transition-all",
                          pngScale === scale
                            ? "border-primary bg-primary-light text-primary"
                            : "border-border bg-white text-body hover:text-heading",
                        )}
                      >
                        {scale}x PNG
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    {(
                      [
                        { key: "transparent", label: "Transparent" },
                        { key: "light", label: "White BG" },
                        { key: "dark", label: "Dark BG" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setPngBgMode(opt.key)}
                        className={cn(
                          "flex-1 rounded-lg border py-1.5 text-[11px] font-medium transition-colors",
                          pngBgMode === opt.key
                            ? "border-heading bg-heading text-white"
                            : "border-border bg-white text-muted hover:text-heading",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={downloadingPng}
                    onClick={handleDownloadPng}
                    className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-60 transition-colors"
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span>
                      {downloadingPng
                        ? "Rendering PNG..."
                        : `Download @${pngScale}x .PNG`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function ExportModal() {
  const {
    activeExportIllustration,
    selectedColor,
    globalBgMode,
    setSelectedColor,
    closeExportModal,
  } = useDrawStore();

  useEffect(() => {
    if (!activeExportIllustration) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeExportModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeExportIllustration, closeExportModal]);

  return (
    <AnimatePresence>
      {activeExportIllustration && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={closeExportModal}
        >
          <ExportModalContent
            key={activeExportIllustration.id}
            illustration={activeExportIllustration}
            initialHex={
              selectedColor ||
              activeExportIllustration.dynamic_color_hex ||
              DEFAULT_BRAND_COLOR
            }
            initialBgMode={globalBgMode}
            onApplyGlobalColor={setSelectedColor}
            onClose={closeExportModal}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
