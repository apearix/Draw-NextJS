function parseViewBoxDimensions(viewBox: string): { width: number; height: number } {
  const parts = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number);

  if (
    parts.length === 4 &&
    Number.isFinite(parts[2]) &&
    Number.isFinite(parts[3]) &&
    parts[2] > 0 &&
    parts[3] > 0
  ) {
    return { width: parts[2], height: parts[3] };
  }

  return { width: 800, height: 600 };
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function downloadSvg(svgString: string, slug: string): void {
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  triggerBlobDownload(blob, `${slug}.svg`);
}

/**
 * Renders the customized SVG into an offscreen HTML5 Canvas at 1x..4x scale and downloads a PNG.
 * Injects explicit width/height attributes from viewBox so Firefox & Safari rasterize reliably.
 */
export async function downloadPng(
  svgString: string,
  viewBox: string,
  scale: 1 | 2 | 3 | 4,
  backgroundColor: string | null,
  slug: string,
): Promise<void> {
  const base = parseViewBoxDimensions(viewBox);
  const rawWidth = Math.round(base.width * scale);
  const rawHeight = Math.round(base.height * scale);

  // Guard maximum canvas dimensions to prevent Safari/mobile memory crashes
  const maxDim = 4096;
  const clampRatio = Math.min(1, maxDim / Math.max(rawWidth, rawHeight));
  const targetWidth = Math.max(1, Math.round(rawWidth * clampRatio));
  const targetHeight = Math.max(1, Math.round(rawHeight * clampRatio));

  const sizedSvg = svgString.replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
    const cleanedAttrs = attrs
      .replace(/\swidth\s*=\s*["'][^"']*["']/gi, "")
      .replace(/\sheight\s*=\s*["'][^"']*["']/gi, "");
    const hasXmlns = /\bxmlns\s*=/i.test(cleanedAttrs);
    const xmlnsAttr = hasXmlns ? "" : ' xmlns="http://www.w3.org/2000/svg"';
    return `<svg${cleanedAttrs}${xmlnsAttr} width="${targetWidth}" height="${targetHeight}">`;
  });

  const svgBlob = new Blob([sizedSvg], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Failed to rasterize SVG image."));
      image.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable.");
    }

    if (backgroundColor) {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode PNG blob."));
      }, "image/png");
    });

    triggerBlobDownload(pngBlob, `${slug}@${scale}x.png`);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
