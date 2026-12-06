"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  Loader2,
  Moon,
  Palette,
  Sparkles,
  Sun,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { applyCustomColor, extractHexColors } from "@/lib/svg/colorSwap";
import { submitIllustration } from "@/lib/services/drawApi";
import { PRESET_BRAND_COLORS } from "@/store/useDrawStore";
import type { DrawCategory, IllustrationStyle } from "@/types/draw";
import { cn } from "@/utils/cn";

interface SubmitStudioClientProps {
  categories: DrawCategory[];
}

const MAX_FILE_BYTES = 307_200; // 300 KB

export function SubmitStudioClient({ categories }: SubmitStudioClientProps) {
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [rawSvg, setRawSvg] = useState<string>("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<number>(
    categories[0]?.id || 1,
  );
  const [style, setStyle] = useState<IllustrationStyle>("duotone");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const [dynamicColorHex, setDynamicColorHex] = useState<string>("#6D28F5");
  const [testSwatchHex, setTestSwatchHex] = useState<string | null>(null);
  const [previewBg, setPreviewBg] = useState<"light" | "dark">("light");

  const [submitting, setSubmitting] = useState(false);
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const detectedColors = useMemo(() => extractHexColors(rawSvg), [rawSvg]);

  const loadSvgContent = (content: string, name?: string) => {
    setErrorMsg(null);
    const trimmed = content.trim();
    if (!/<svg[\s>]/i.test(trimmed)) {
      setErrorMsg("File does not appear to contain valid <svg> markup.");
      return;
    }

    setRawSvg(trimmed);
    if (name) {
      setFileName(name);
      if (!title) {
        const cleanTitle = name
          .replace(/\.svg$/i, "")
          .replace(/[-_]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        setTitle(cleanTitle);
      }
    }

    const found = extractHexColors(trimmed);
    const nonNeutral = found.find(
      (c) => !["#FFFFFF", "#000000", "#111827", "#0F172A"].includes(c.hex),
    );
    const defaultDynamic = nonNeutral?.hex || found[0]?.hex || "#6D28F5";
    setDynamicColorHex(defaultDynamic);
    setTestSwatchHex(null);
  };

  const handleFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".svg") && file.type !== "image/svg+xml") {
      setErrorMsg("Please select a valid .svg file.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg("SVG file size exceeds 300 KB limit.");
      return;
    }
    const text = await file.text();
    loadSvgContent(text, file.name);
  };

  const addTag = (raw: string) => {
    const clean = raw.trim().toLowerCase().replace(/^#/, "");
    if (!clean) return;
    if (tags.includes(clean)) return;
    if (tags.length >= 8) {
      toast.info("Maximum 8 tags allowed.");
      return;
    }
    setTags((prev) => [...prev, clean]);
    setTagInput("");
  };

  const livePreviewSvg = useMemo(() => {
    if (!rawSvg) return "";
    // Client preview strips <script> tags visually; backend performs full DOMPurify + SVGO
    const safeClientPreview = rawSvg.replace(
      /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
      "",
    );
    return applyCustomColor(
      safeClientPreview,
      dynamicColorHex,
      testSwatchHex || dynamicColorHex,
    );
  }, [rawSvg, dynamicColorHex, testSwatchHex]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!rawSvg.trim()) {
      setErrorMsg("Please upload an .svg file or paste SVG code.");
      return;
    }
    if (!title.trim()) {
      setErrorMsg("Please enter a title for your illustration.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitIllustration({
        title: title.trim(),
        description: description.trim() || undefined,
        svg: rawSvg,
        dynamic_color_hex: dynamicColorHex,
        category_id: categoryId,
        style,
        tags,
      });

      setSubmittedTitle(created.title);
      toast.success("Submitted! Your SVG is now queued for moderation.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Submission failed.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedTitle) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-3xl border border-border bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-heading">
            Submitted for Review!
          </h1>
          <p className="mt-2 text-sm text-body leading-relaxed">
            <strong>{submittedTitle}</strong> has been sanitized, SVGO-optimized,
            and placed in the moderation queue. Once approved, it will go live on{" "}
            <span className="font-semibold text-primary">draw.apearix.com</span>.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSubmittedTitle(null);
                setRawSvg("");
                setFileName(null);
                setTitle("");
                setDescription("");
                setTags([]);
              }}
              className="rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
            >
              Submit Another SVG
            </button>
            <Link
              href="/"
              className="rounded-xl border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-heading hover:bg-surface-alt"
            >
              Back to Gallery
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border-accent bg-primary-light px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          Community Contribution Studio
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-heading">
          Submit an Open-Source SVG Illustration
        </h1>
        <p className="mt-1.5 text-sm text-body">
          Upload your SVG, pick which hex color becomes customizable, and preview live re-theming before submitting.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* LEFT: Upload + Metadata Form */}
        <div className="lg:col-span-6 space-y-5 rounded-3xl border border-border bg-white p-6 shadow-xs">
          {/* Upload vs Raw Paste Tabs */}
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-surface p-1">
            <button
              type="button"
              onClick={() => setInputMode("upload")}
              className={cn(
                "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold",
                inputMode === "upload"
                  ? "bg-white text-heading shadow-xs"
                  : "text-muted",
              )}
            >
              <UploadCloud className="h-3.5 w-3.5 text-primary" />
              <span>Upload .SVG File</span>
            </button>
            <button
              type="button"
              onClick={() => setInputMode("paste")}
              className={cn(
                "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold",
                inputMode === "paste"
                  ? "bg-white text-heading shadow-xs"
                  : "text-muted",
              )}
            >
              <Code2 className="h-3.5 w-3.5 text-primary" />
              <span>Paste Raw SVG</span>
            </button>
          </div>

          {inputMode === "upload" ? (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files[0];
                if (dropped) void handleFile(dropped);
              }}
              className={cn(
                "mb-0 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all",
                isDragging
                  ? "border-primary bg-primary-light/40"
                  : "border-border bg-surface hover:border-primary/50",
              )}
            >
              <UploadCloud className="h-8 w-8 text-primary mb-2" />
              <p className="text-sm font-semibold text-heading">
                {fileName ? fileName : "Drag & drop your .svg file here"}
              </p>
              <p className="mt-1 text-xs text-muted">
                or click to browse · Max 300 KB · Auto-sanitized with DOMPurify & SVGO
              </p>
              <input
                type="file"
                accept=".svg,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) void handleFile(picked);
                }}
              />
            </label>
          ) : (
            <div>
              <label htmlFor="raw-svg-input" className="block">
                Raw SVG Code <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="raw-svg-input"
                rows={6}
                value={rawSvg}
                onChange={(e) => loadSvgContent(e.target.value)}
                placeholder='<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">...</svg>'
                className="font-mono text-xs"
              />
            </div>
          )}

          <div>
            <label htmlFor="svg-title" className="block">
              Illustration Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="svg-title"
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Empty Cloud Storage"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="svg-category" className="block">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="svg-category"
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="svg-style" className="block">
                Style <span className="text-rose-500">*</span>
              </label>
              <select
                id="svg-style"
                value={style}
                onChange={(e) => setStyle(e.target.value as IllustrationStyle)}
              >
                <option value="duotone">Duotone</option>
                <option value="flat">Flat</option>
                <option value="outline">Outline</option>
                <option value="isometric">Isometric</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="svg-tags" className="block">
              Tags (up to 8)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-full bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary"
                >
                  #{t}
                  <button
                    type="button"
                    onClick={() =>
                      setTags((prev) => prev.filter((item) => item !== t))
                    }
                    className="hover:text-heading"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <input
              id="svg-tags"
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTag(tagInput);
                }
              }}
              onBlur={() => addTag(tagInput)}
              placeholder="Type keyword (e.g. startup, 404, ai) and press Enter"
            />
          </div>

          <div>
            <label htmlFor="svg-desc" className="block">
              Description (Optional)
            </label>
            <textarea
              id="svg-desc"
              rows={2}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description for search & SEO..."
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !rawSvg}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60 transition-all"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Sanitizing & Submitting...</span>
              </>
            ) : (
              <span>Submit for Review</span>
            )}
          </button>
        </div>

        {/* RIGHT: Live Preview & Dynamic Color Picker */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl border border-border bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-heading">
                Live Preview & Dynamic Color Selector
              </h2>
              <button
                type="button"
                onClick={() =>
                  setPreviewBg((m) => (m === "light" ? "dark" : "light"))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-heading"
              >
                {previewBg === "dark" ? (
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
                previewBg === "dark"
                  ? "border-white/10 bg-[#0F172A]"
                  : "border-border bg-surface",
              )}
            >
              {livePreviewSvg ? (
                <div
                  className="h-full w-full flex items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:h-full [&>svg]:w-auto"
                  dangerouslySetInnerHTML={{ __html: livePreviewSvg }}
                />
              ) : (
                <p className="text-xs text-muted">
                  Upload or paste an SVG on the left to inspect its detected colors.
                </p>
              )}
            </div>

            {/* Step 1: Select Dynamic Color */}
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold text-heading">
                  1. Pick Primary Dynamic Color (re-themable by users)
                </span>
              </div>

              {detectedColors.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {detectedColors.map((c) => {
                    const selected = dynamicColorHex === c.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => {
                          setDynamicColorHex(c.hex);
                          setTestSwatchHex(null);
                        }}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-mono font-semibold transition-all",
                          selected
                            ? "border-primary bg-primary-light text-primary ring-2 ring-primary/20"
                            : "border-border bg-surface text-heading hover:border-primary/40",
                        )}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.hex}</span>
                        <span className="text-[10px] text-muted">×{c.count}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted">
                  Detected hex colors will appear here automatically.
                </p>
              )}
            </div>

            {/* Step 2: Test Live Color Swap */}
            {rawSvg && (
              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs font-bold text-heading mb-2.5">
                  2. Test Live Swap (simulates gallery color picker)
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTestSwatchHex(null)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-xs font-semibold",
                      !testSwatchHex
                        ? "border-heading bg-heading text-white"
                        : "border-border bg-white text-body",
                    )}
                  >
                    Original ({dynamicColorHex})
                  </button>
                  {PRESET_BRAND_COLORS.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setTestSwatchHex(sw.hex)}
                      title={`Test ${sw.name}`}
                      className={cn(
                        "h-6 w-6 rounded-full border",
                        testSwatchHex === sw.hex
                          ? "ring-2 ring-primary ring-offset-2 border-heading"
                          : "border-black/10",
                      )}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
