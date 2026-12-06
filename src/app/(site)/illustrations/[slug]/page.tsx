import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IllustrationDetailClient } from "@/components/draw/IllustrationDetailClient";
import { fetchIllustrationBySlugServer } from "@/lib/services/drawApi";

const getIllustration = cache(async (slug: string) =>
  fetchIllustrationBySlugServer(slug),
);

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getIllustration(slug);

  if (!data) {
    return { title: "Illustration Not Found" };
  }

  const { illustration } = data;
  const title = `${illustration.title} — Free Customizable SVG Illustration`;
  const description =
    illustration.description ||
    `Download and customize ${illustration.title} (${illustration.style}) as SVG, React JSX, or high-res PNG on Apearix Draw.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://draw.apearix.com/illustrations/${illustration.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://draw.apearix.com/illustrations/${illustration.slug}`,
      type: "article",
    },
  };
}

export default async function IllustrationDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getIllustration(slug);

  if (!data) {
    notFound();
  }

  const { illustration, similar } = data;

  const jsonLdImageObject = {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    name: illustration.title,
    description:
      illustration.description ||
      `${illustration.title} open-source SVG illustration`,
    url: `https://draw.apearix.com/illustrations/${illustration.slug}`,
    encodingFormat: "image/svg+xml",
    license: "https://opensource.org/licenses/MIT",
    creator: {
      "@type": "Person",
      name: illustration.author.name,
      url: `https://draw.apearix.com/u/${illustration.author.username}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdImageObject) }}
      />
      <IllustrationDetailClient
        illustration={illustration}
        similar={similar}
      />
    </>
  );
}
