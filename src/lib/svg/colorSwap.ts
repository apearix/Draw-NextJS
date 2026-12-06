/**
 * Normalizes a 3-digit (#RGB) or 6-digit (#RRGGBB) hex string to uppercase #RRGGBB.
 */
export function normalizeHex(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(trimmed)) return trimmed;

  const short = /^#([0-9A-F])([0-9A-F])([0-9A-F])$/.exec(trimmed);
  if (short) {
    return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  }
  return null;
}

function escapeRegExp(val: string): string {
  return val.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Replaces the illustration's primary dynamic color with the user's selected brand hex
 * in O(n) with zero extra API calls.
 */
export function applyCustomColor(
  svgString: string,
  originalHex: string,
  selectedHex: string | null | undefined,
): string {
  const target = normalizeHex(selectedHex);
  const source = normalizeHex(originalHex);

  if (!svgString || !target || !source || target === source) {
    return svgString;
  }

  const patterns = [escapeRegExp(source)];

  // Also match 3-digit shorthand if source is compressible (e.g. #AABBCC -> #ABC)
  if (
    source[1] === source[2] &&
    source[3] === source[4] &&
    source[5] === source[6]
  ) {
    patterns.push(escapeRegExp(`#${source[1]}${source[3]}${source[5]}`));
  }

  const regex = new RegExp(`(${patterns.join("|")})(?![0-9a-fA-F])`, "gi");
  return svgString.replace(regex, target);
}

/**
 * Extracts unique 6-digit hex colors sorted by occurrence count (for /submit studio preview).
 */
export function extractHexColors(
  svgMarkup: string,
): { hex: string; count: number }[] {
  const counts = new Map<string, number>();
  const matches = svgMarkup.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g);

  for (const match of matches) {
    const normalized = normalizeHex(match[0]);
    if (!normalized) continue;
    counts.set(normalized, (counts.get(normalized) || 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([hex, count]) => ({ hex, count }))
    .sort((a, b) => b.count - a.count);
}
