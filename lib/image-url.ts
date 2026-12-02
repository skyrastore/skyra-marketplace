// ═══════════════════════════════════════════════════════════
// Upscale small source images via images.weserv.nl (free Lanczos
// resizer). UniPlay game artwork is only 200×200 at its "-large"
// variant, which browser bilinear blurs when rendered at ≥400 CSS
// px with DPR 2-3x. Weserv's Lanczos-3 keeps the edges crisp and
// converts to WebP in the same step (smaller bytes).
//
// Returns the original url unchanged for empty / non-http / data: /
// blob: / already-proxied / /public inputs so this is safe to apply
// everywhere a <img src=…> is rendered.
// ═══════════════════════════════════════════════════════════

type Opts = {
  width: number;
  height?: number;      // Omit for proportional resize
  quality?: number;     // 1-100, default 85
  sharpen?: number;     // 0-10, default 1 (subtle)
  fit?: "cover" | "contain" | "inside" | "outside";
};

export function optimizeImageUrl(src: string | null | undefined, opts: Opts): string {
  if (!src) return "";
  // Skip data URLs, blob URLs, and anything already going through weserv.
  if (src.startsWith("data:") || src.startsWith("blob:") || src.includes("images.weserv.nl")) return src;
  // Skip relative /public paths — those are already optimally served.
  if (src.startsWith("/")) return src;
  // Strip protocol so weserv's `url` param can carry the rest cleanly.
  const stripped = src.replace(/^https?:\/\//, "");
  const params = new URLSearchParams({
    url: stripped,
    w: String(opts.width),
    output: "webp",
    q: String(opts.quality ?? 85),
    sharp: String(opts.sharpen ?? 1),
    fit: opts.fit ?? "cover",
  });
  if (opts.height) params.set("h", String(opts.height));
  return `https://images.weserv.nl/?${params.toString()}`;
}
