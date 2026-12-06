const ATTR_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  "accent-height": "accentHeight",
  "alignment-baseline": "alignmentBaseline",
  "arabic-form": "arabicForm",
  "baseline-shift": "baselineShift",
  "cap-height": "capHeight",
  "clip-path": "clipPath",
  "clip-rule": "clipRule",
  "color-interpolation": "colorInterpolation",
  "color-interpolation-filters": "colorInterpolationFilters",
  "color-profile": "colorProfile",
  "color-rendering": "colorRendering",
  "dominant-baseline": "dominantBaseline",
  "enable-background": "enableBackground",
  "fill-opacity": "fillOpacity",
  "fill-rule": "fillRule",
  "flood-color": "floodColor",
  "flood-opacity": "floodOpacity",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-size-adjust": "fontSizeAdjust",
  "font-stretch": "fontStretch",
  "font-style": "fontStyle",
  "font-variant": "fontVariant",
  "font-weight": "fontWeight",
  "glyph-name": "glyphName",
  "glyph-orientation-horizontal": "glyphOrientationHorizontal",
  "glyph-orientation-vertical": "glyphOrientationVertical",
  "horiz-adv-x": "horizAdvX",
  "horiz-origin-x": "horizOriginX",
  "image-rendering": "imageRendering",
  "letter-spacing": "letterSpacing",
  "lighting-color": "lightingColor",
  "marker-end": "markerEnd",
  "marker-mid": "markerMid",
  "marker-start": "markerStart",
  "overline-position": "overlinePosition",
  "overline-thickness": "overlineThickness",
  "paint-order": "paintOrder",
  "panose-1": "panose1",
  "pointer-events": "pointerEvents",
  "rendering-intent": "renderingIntent",
  "shape-rendering": "shapeRendering",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "strikethrough-position": "strikethroughPosition",
  "strikethrough-thickness": "strikethroughThickness",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-opacity": "strokeOpacity",
  "stroke-width": "strokeWidth",
  "text-anchor": "textAnchor",
  "text-decoration": "textDecoration",
  "text-rendering": "textRendering",
  "underline-position": "underlinePosition",
  "underline-thickness": "underlineThickness",
  "unicode-bidi": "unicodeBidi",
  "unicode-range": "unicodeRange",
  "units-per-em": "unitsPerEm",
  "v-alphabetic": "vAlphabetic",
  "v-hanging": "vHanging",
  "v-ideographic": "vIdeographic",
  "v-mathematical": "vMathematical",
  "vector-effect": "vectorEffect",
  "vert-adv-y": "vertAdvY",
  "vert-origin-x": "vertOriginX",
  "vert-origin-y": "vertOriginY",
  "word-spacing": "wordSpacing",
  "writing-mode": "writingMode",
  "x-height": "xHeight",
  "xlink:actuate": "xlinkActuate",
  "xlink:arcrole": "xlinkArcrole",
  "xlink:href": "xlinkHref",
  "xlink:role": "xlinkRole",
  "xlink:show": "xlinkShow",
  "xlink:title": "xlinkTitle",
  "xlink:type": "xlinkType",
  "xml:base": "xmlBase",
  "xml:lang": "xmlLang",
  "xml:space": "xmlSpace",
  "xmlns:xlink": "xmlnsXlink",
};

function toPascalCase(slugOrTitle: string): string {
  const words = slugOrTitle
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const joined = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");

  if (!joined) return "ApearixIllustration";
  return /^\d/.test(joined) ? `Illustration${joined}` : `${joined}Illustration`;
}

function cssStringToReactStyle(styleStr: string): string {
  const entries = styleStr
    .split(";")
    .map((rule) => rule.trim())
    .filter(Boolean)
    .map((rule) => {
      const colonIdx = rule.indexOf(":");
      if (colonIdx === -1) return null;
      const rawKey = rule.slice(0, colonIdx).trim();
      const rawVal = rule.slice(colonIdx + 1).trim();
      const camelKey = rawKey.replace(/-([a-z])/g, (_, ch: string) =>
        ch.toUpperCase(),
      );
      return `${camelKey}: "${rawVal.replace(/"/g, '\\"')}"`;
    })
    .filter((entry): entry is string => Boolean(entry));

  return `style={{ ${entries.join(", ")} }}`;
}

/**
 * Converts sanitized SVG markup into a copy-ready React / Next.js TypeScript component.
 */
export function svgToReactComponent(svgString: string, slugOrTitle: string): string {
  const componentName = toPascalCase(slugOrTitle);

  let jsxBody = svgString.trim();

  // Convert inline style="..." strings into React style={{ ... }} objects
  jsxBody = jsxBody.replace(
    /\bstyle\s*=\s*(["'])([\s\S]*?)\1/gi,
    (_m, _q: string, inner: string) => cssStringToReactStyle(inner),
  );

  // Convert HTML/SVG kebab & namespaced attributes to React camelCase props
  jsxBody = jsxBody.replace(
    /\b([a-zA-Z0-9:-]+)\s*=/g,
    (full, attrName: string) => {
      const mapped = ATTR_MAP[attrName.toLowerCase()];
      return mapped ? `${mapped}=` : full;
    },
  );

  // Remove fixed xmlns if redundant or keep clean, and spread {...props} onto root <svg>
  jsxBody = jsxBody.replace(/<svg\b([^>]*)>/i, "<svg$1 {...props}>");

  // Indent body lines nicely
  const indented = jsxBody
    .replace(/></g, ">\n  <")
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n");

  return `import type { SVGProps } from "react";

export function ${componentName}(props: SVGProps<SVGSVGElement>) {
  return (
${indented}
  );
}
`;
}
