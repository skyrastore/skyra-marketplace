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
// the grouped card. Derived from each variant's slug/name — cheap and local so
// the rule stays visible next to the data, not scattered across tables.
export function variantLabel(g: Game): string {
  const m = g.slug.match(/-via-([a-z]+)$|-([a-z]+)$/i);
  const raw = (m?.[1] || m?.[2] || "").toLowerCase();
  if (raw === "id") return "Via ID";
  if (raw === "login") return "Via Login";
  if (raw === "gift") return "Via Gift";
  if (raw === "username") return "Via Username";
  if (raw === "adstore") return "Via Adstore";
  if (raw === "global") return "Global";
  if (raw === "max") return "MAX";
  if (raw === "lite") return "Lite";
  // Fallback: last word of the name (e.g. "Mobile Legends ... Turkey" → "Turkey").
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
