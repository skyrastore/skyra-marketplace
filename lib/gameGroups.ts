import type { Game } from "./supabase";

// Human-readable display name per variant group (what the catalog card shows).
// Falls back to the first variant's name when a group slug isn't listed here.
const GROUP_DISPLAY_NAMES: Record<string, string> = {
  sky: "Sky: Children of the Light",
  roblox: "Roblox",
  "free-fire": "Free Fire",
  "pubg-mobile": "PUBG Mobile",
  "mobile-legends": "Mobile Legends: Bang Bang",
  heartopia: "Heartopia",
};

// Short label for the variant badge shown on the picker modal and tiny chip on
// the grouped card. Prefers reading from the display name ("(Via X)" or
// everything after the group prefix) so editors can tweak labels directly in
// the games table without touching code. Falls back to slug-suffix parsing.
export function variantLabel(g: Game, groupDisplayName?: string): string {
  // Primary: explicit "(Via X)" in the name, e.g. "Heartopia (Via Login 1)".
  const parenMatch = g.name.match(/\(Via ([^)]+)\)/i);
  if (parenMatch) return "Via " + parenMatch[1];

  // Secondary: strip the group display name prefix — the leftover is the
  // variant's distinguishing suffix ("Mobile Legends: Bang Bang ID" → "ID",
  // "PUBG Mobile - Lite" → "Lite", etc). Regex-escape the group name so
  // characters like "." and ":" don't blow up the pattern.
  if (groupDisplayName) {
    const escaped = groupDisplayName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const stripped = g.name
      .replace(new RegExp("^" + escaped + "\\s*[-:·]?\\s*", "i"), "")
      .trim();
    if (stripped && stripped !== g.name) return stripped;
  }

  // Fallback: slug suffix mapping (preserved for games that don't fit the
  // name conventions above).
  const m = g.slug.match(/-via-([a-z]+)$|-([a-z]+)$/i);
  const raw = (m?.[1] || m?.[2] || "").toLowerCase();
  if (raw === "id") return "ID";
  if (raw === "login") return "Via Login";
  if (raw === "gift") return "Via Gift";
  if (raw === "username") return "Via Username";
  if (raw === "adstore") return "Alt";
  if (raw === "global") return "Global";
  if (raw === "max") return "MAX";
  if (raw === "lite") return "Lite";
  const words = g.name.split(/\s+/);
  return words[words.length - 1] || "Variant";
}

export type GameGroup = {
  // The game used to render the catalog card (icon, image, publisher). Its
  // `name` is the group display name, not the variant's full name — so cards
  // say "Sky: Children of the Light" rather than "Sky: ... (Via Login)".
  display: Game;
  // Every variant (including the one used as `display`), sorted by sort_order.
  // length === 1 means it's a standalone game that should link straight through.
  variants: Game[];
  // The group_slug shared by all variants, or null for standalone.
  groupSlug: string | null;
};

// Collapse per-variant rows into one card per group. Standalone games
// (group_slug IS NULL) pass through untouched as a 1-variant group.
export function groupGames(games: Game[]): GameGroup[] {
  const bySlug = new Map<string, Game[]>();
  const standalone: GameGroup[] = [];

  for (const g of games) {
    if (!g.group_slug) {
      standalone.push({ display: g, variants: [g], groupSlug: null });
    } else {
      const list = bySlug.get(g.group_slug) ?? [];
      list.push(g);
      bySlug.set(g.group_slug, list);
    }
  }

  const grouped: GameGroup[] = [];
  for (const [slug, variants] of bySlug) {
    variants.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
    const first = variants[0];
    const display: Game = {
      ...first,
      name: GROUP_DISPLAY_NAMES[slug] ?? first.name,
    };
    grouped.push({ display, variants, groupSlug: slug });
  }

  // Sort final list by sort_order of the display game, then by name — keeps
  // single-card groups sitting next to their standalone peers naturally.
  return [...standalone, ...grouped].sort(
    (a, b) =>
      a.display.sort_order - b.display.sort_order ||
      a.display.name.localeCompare(b.display.name)
  );
}
