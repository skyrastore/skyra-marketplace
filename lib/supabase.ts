import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─────────────────────────────────────────────
// Types (match Supabase schema)
// ─────────────────────────────────────────────

export type Game = {
  id: string;
  slug: string;
  name: string;
  publisher: string | null;
  icon_emoji: string;
  image_url: string | null;
  color_theme: string;
  category: string;
  input_type: string;
  instructions: string | null;
  is_active: boolean;
  is_featured: boolean;
  is_special_offer: boolean;
  external_url: string | null;
  sort_order: number;
  // Non-null when this game is a variant of a larger group (Sky Via Login/ID/Gift,
  // MLBB regions, PUBG editions, …). Catalog renders one card per group and
  // opens a variant picker modal on click. See also group_slug backfill in the
  // add_group_slug_to_games migration.
  group_slug: string | null;
  // Label shown inside the variant picker modal when group_slug is set
  // ("Via Login", "Via Gift", "Flashsale"). Null for standalone games.
  variant_label: string | null;
  // Which home-page section this card renders in. Owns the home layout now
  // that it's sheet-driven — no more hardcoded VOUCHER_GROUPS slug lists.
  // mobile / joki / pc_games / ingame_voucher / platform_voucher / app_voucher / ppob
  tab_home: string;
  // Who owns is_available: unlimited (default) / uniplay (auto) /
  // saldo_driven (Apps Script, iTunes balance) / stock_qty (Apps Script, per-SKU count).
  stock_mode: string;
};

export type Product = {
  id: string;
  game_id: string;
  name: string;
  amount: number | null;
  unit: string | null;
  price_idr: number;
  price_vip_idr: number | null;
  // cost_idr intentionally omitted — frontend runs on the anon key and the
  // column is being revoked from anon. Admin flows that need margin fetch
  // it server-side with the service role key and cast separately.
  supplier: string;
  supplier_sku: string | null;
  notes: string | null;
  is_hot: boolean;
  is_available: boolean;
  sort_order: number;
  category: string | null;
};

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

export async function fetchGameWithProducts(slug: string) {
  const { data: game, error: gameErr } = await supabase
    .from("games")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (gameErr || !game) return { game: null, products: [] };

  // Explicit column list — cost_idr (admin's buy-price / margin) is kept
  // out so the anon-key path never leaks it to the browser. Any future
  // field goes here, not on a broadening select("*").
  const { data: products } = await supabase
    .from("products")
    .select("id, game_id, name, amount, unit, price_idr, price_vip_idr, supplier, supplier_sku, notes, is_hot, is_available, sort_order, created_at, updated_at, category")
    .eq("game_id", game.id)
    .eq("is_available", true)
    .order("sort_order", { ascending: true });

  return { game: game as Game, products: (products || []) as Product[] };
}

export async function fetchAllGames() {
  const { data } = await supabase
    .from("games")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  return (data || []) as Game[];
}

export type Promo = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  background_gradient: string | null;
  cta_text: string | null;
  cta_url: string | null;
  is_active: boolean;
  sort_order: number;
};

export function fmtIDR(n: number): string {
  return "Rp " + n.toLocaleString("id-ID");
}
