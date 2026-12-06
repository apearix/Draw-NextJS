import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { GalleryClient } from "@/components/draw/GalleryClient";
import {
  fetchCategoriesServer,
  fetchPublicFeedServer,
} from "@/lib/services/drawApi";

export const metadata: Metadata = {
  title: "Apearix Draw | Open-Source Customizable SVG Illustrations",
  description:
    "Browse 40+ open-source SVG illustrations. Change brand colors in real time across the entire gallery and copy SVG, React JSX, or high-res PNGs in 1 click.",
  alternates: {
    canonical: "https://draw.apearix.com",
  },
};

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    style?: string;
    tag?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const sp = await searchParams;
  const q = sp.q || "";
  const category = sp.category || "all";
  const style = sp.style || "all";
  const tag = sp.tag || "";
  const sort = sp.sort || "popular";
  const page = Math.max(1, Number(sp.page || 1) || 1);

  const [categories, feed] = await Promise.all([
    fetchCategoriesServer(),
    fetchPublicFeedServer({
      q: q || undefined,
      category,
      style,
      tag: tag || undefined,
      sort,
      page,
      limit: 24,
    }),
  ]);

  return (
    <div className="relative bg-white">
      {/* Compact High-Craft Hero reusing Apearix Technical Grid & Ambient Glows */}
      <section className="relative overflow-hidden border-b border-border bg-white pt-10 pb-10 sm:pt-14 sm:pb-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(#111827 1px, transparent 1px), linear-gradient(90deg, #111827 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(109,40,245,0.12)_0%,transparent_70%)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_center,rgba(109,40,245,0.08)_0%,transparent_70%)] blur-3xl"
        />

        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-accent bg-primary-light px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              MIT Open-Source · Live Brand Swapping
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-heading sm:text-5xl">
              Illustrations that adapt to{" "}
              <span className="bg-linear-to-r from-[#6D28F5] to-[#A855F7] bg-clip-text text-transparent">
                your brand color
              </span>{" "}
              instantly.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-body leading-relaxed">
              Pick any hex color below to re-theme the entire gallery in real time. Copy optimized SVG, React/Next.js JSX components, or crisp 1x–4x PNGs in one click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/submit"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-primary-hover transition-all"
            >
              <span>Submit Your SVG</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <GalleryClient
        initialItems={feed.items}
        initialMeta={feed.meta}
        categories={categories}
        initialQuery={{ q, category, style, tag, sort, page }}
      />
    </div>
  );
}
