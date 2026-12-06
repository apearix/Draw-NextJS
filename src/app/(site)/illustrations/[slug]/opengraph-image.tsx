import { ImageResponse } from "next/og";
import { fetchIllustrationBySlugServer } from "@/lib/services/drawApi";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function IllustrationOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchIllustrationBySlugServer(slug);
  const title = data?.illustration.title || "Open-Source SVG Illustration";
  const category = data?.illustration.category.name || "Apearix Draw";
  const style = data?.illustration.style || "vector";
  const author = data?.illustration.author.username || "apearix";
  const hex = data?.illustration.dynamic_color_hex || "#6D28F5";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          backgroundColor: "#FAFAFC",
          fontFamily: "sans-serif",
          borderBottom: `14px solid ${hex}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 900, color: "#111827" }}>
            Apearix <span style={{ color: hex }}>Draw</span>
          </span>
          <span
            style={{
              borderRadius: "9999px",
              backgroundColor: "#F4F0FF",
              color: hex,
              padding: "8px 20px",
              fontSize: 18,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            {category} · {style}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <h1
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: "#111827",
              margin: 0,
              lineHeight: 1.08,
            }}
          >
            {title}
          </h1>
          <p style={{ fontSize: 26, color: "#4B5563", margin: 0 }}>
            Customize colors live & copy SVG, React JSX, or high-res PNG · by @{author}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 20,
            color: "#6B7280",
            fontWeight: 600,
          }}
        >
          <span>MIT License · Open Source</span>
          <span>draw.apearix.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
