import { ImageResponse } from "next/og";

export const alt = "Apearix Draw | Open-Source Customizable SVG Illustrations";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 80px",
          backgroundColor: "#050711",
          position: "relative",
          overflow: "hidden",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `
              linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)
            `,
            backgroundSize: "48px 48px",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "-15%",
            left: "30%",
            width: "600px",
            height: "600px",
            background:
              "radial-gradient(circle, rgba(109, 40, 245, 0.4) 0%, rgba(0, 0, 0, 0) 70%)",
            borderRadius: "50%",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 10,
          }}
        >
          <span
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.5px",
            }}
          >
            Apearix <span style={{ color: "#A855F7" }}>Draw</span>
          </span>
          <div
            style={{
              display: "flex",
              backgroundColor: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              borderRadius: "9999px",
              padding: "8px 18px",
              fontSize: 14,
              fontWeight: 700,
              color: "#CBD5E1",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
            }}
          >
            MIT Open Source
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", zIndex: 10 }}>
          <h1
            style={{
              fontSize: 74,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.04,
              letterSpacing: "-2px",
              margin: 0,
            }}
          >
            Customizable <span style={{ color: "#A855F7" }}>SVG</span> Illustrations.
          </h1>
          <p
            style={{
              fontSize: 28,
              fontWeight: 500,
              color: "#94A3B8",
              marginTop: "18px",
              maxWidth: "880px",
            }}
          >
            Swap brand colors live across every illustration. Export clean SVG, React JSX, or 4x PNGs in one click.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            {["Live Color Swap", "React JSX", "SVGO Sanitized", "4x PNG Export"].map(
              (chip) => (
                <div
                  key={chip}
                  style={{
                    backgroundColor: "rgba(109, 40, 245, 0.16)",
                    border: "1px solid rgba(168, 85, 247, 0.3)",
                    borderRadius: "10px",
                    padding: "10px 18px",
                    fontSize: 15,
                    fontWeight: 600,
                    color: "#E2E8F0",
                  }}
                >
                  {chip}
                </div>
              ),
            )}
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: "#94A3B8" }}>
            draw.apearix.com
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
