import type { Metadata } from "next";
import { SubmitStudioClient } from "@/components/draw/SubmitStudioClient";
import { fetchCategoriesServer } from "@/lib/services/drawApi";

export const metadata: Metadata = {
  title: "Submit Illustration",
  description:
    "Contribute open-source SVG illustrations to Apearix Draw. Auto-sanitized, SVGO-optimized, and live color-customizable.",
};

export default async function SubmitPage() {
  const categories = await fetchCategoriesServer();
  return <SubmitStudioClient categories={categories} />;
}
