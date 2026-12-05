"use client";
export const runtime = "edge";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase, fmtIDR, type Game, type Product } from "@/lib/supabase";
import { CATEGORY_ICON_URLS } from "@/lib/categoryIcons";
import { toast } from "sonner";
import { useI18n } from "@/components/i18n-provider";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { ContactInput, type ContactValue, toPhoneString } from "@/components/contact-input";
import { ReviewCard, StarRow, type ReviewData } from "@/components/review-card";
import { DEFAULT_COUNTRY } from "@/lib/countryCodes";
import { useAuth } from "@/components/auth-provider";
import { getSettings, computePayPalAmount, fmtUSD } from "@/lib/settings";
import { DOKU_CHANNELS, activeChannels, computeChannelFee, isChannelEligible } from "@/lib/doku-channels";
import { ENABLE_INTERNATIONAL_PAYMENTS } from "@/lib/feature-flags";
import {
  Gift, Calendar, CalendarDays, Moon, Star, Trophy, CreditCard, Package, Gem,
  CheckCircle2, Zap, Lock, Clock, Phone, Ticket, Pencil, ClipboardList,
  MessageCircle, Flame, ArrowLeft, Minus, Plus, Lightbulb, Eye, EyeOff, Wallet,
  Ban,
  type LucideIcon,
} from "lucide-react";

type ClaimedVoucher = {
  voucher_code: string;
  voucher: {
    code: string;
    title: string | null;
    description: string | null;
    discount_type: string;
    discount_value: number;
    max_discount_idr: number | null;
    min_purchase_idr: number;
  };
};

const LOGO_URL = "https://lh3.googleusercontent.com/d/1HmBuyY8D5ccBUUAP-GsCuiTNxpxsaDsu";

type InputField = {
  key: string;
  label: string;
  type: string;
  placeholder?: string;
  required?: boolean;
  hint?: string;
  inputmode?: "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search";
  options?: string[];
  locked?: boolean;
  // Regex that the value must match. Used e.g. for the UUID-style
  // Sky player_id. Matches after trim; empty values skip the check and
  // rely on `required` instead.
  pattern?: string;
  pattern_message?: string;
  // Dynamic label: swap `label` based on another field's current value.
  // Used by sky-via-login so the "account" field reads "Gmail" when the
  // user picks Google, "Email PSN" when they pick PlayStation, etc.
  // Falls back to `label` for values not in the map.
  labels_by?: { field: string; map: Record<string, string> };
  // Show this field only when the selected product's name contains one
  // of the listed substrings (case-insensitive). Owner's "KHUSUS ITEM"
  // column from the FORM ORDER sheet — e.g. Email Canva renders only
  // for Canva Pro Member items, not the Owner variants. Undefined /
  // empty = always visible.
  only_if_product_contains?: string[];
};

// ─────────────────────────────────────────────
// Product category classifier
// Prefers products.category from DB (mirrors UniPlay's own section structure);
// falls back to name-based heuristic for rows that have no DB category yet.
// ─────────────────────────────────────────────
function iconForCategoryLabel(label: string): LucideIcon {
  const l = label.toLowerCase();
  if (l.includes("first")) return Gift;
  if (l.includes("weekly")) return Calendar;
  if (l.includes("monthly")) return CalendarDays;
  if (l.includes("twilight")) return Moon;
  if (l.includes("starlight")) return Star;
  if (l.includes("battle") || l.includes("season") || l.includes("pass")) return Trophy;
  if (l.includes("member")) return CreditCard;
  if (l.includes("special") || l.includes("spesial")) return Star;
  if (l.includes("bundle") || l.includes("gift")) return Gift;
  if (l.includes("package") || l.includes("paket")) return Package;
  if (l.includes("voucher")) return Ticket;
  if (l.includes("diamond") || l.includes("crystal") || l.includes("gem")) return Gem;
  return Gem;
}

function categorizeProduct(name: string, dbCategory?: string | null): { key: string; Icon: LucideIcon; label?: string } {
  // DB wins — DB category is already aligned with UniPlay's own section headers
  if (dbCategory && dbCategory.trim()) {
    const label = dbCategory.trim();
    return { key: label, Icon: iconForCategoryLabel(label), label };
  }
  const n = name.toLowerCase();
  // Guard GAMG first — biar gak ketangkep "monthly" / "bundle" regex
  if (/\bgamg\b/.test(n)) return { key: "gamg", Icon: Lock };
  if (/first\s*(recharge|topup)|1st\s*topup|2x\s*diamond/.test(n)) return { key: "first", Icon: Gift };
  if (/weekly.*(pass|diamond)|elite.*pack/.test(n)) return { key: "weekly", Icon: Calendar };
  if (/monthly.*(pass|bundle|epic|ticket|card)/.test(n)) return { key: "monthly", Icon: CalendarDays };
  if (/twilight/.test(n)) return { key: "twilight", Icon: Moon };
  if (/starlight/.test(n)) return { key: "starlight", Icon: Star };
  if (/battle.*pass|season.*pass|royale.*pass|elite.*pass/.test(n)) return { key: "season", Icon: Trophy };
  if (/membership|member\b|m-card/.test(n)) return { key: "member", Icon: CreditCard };
  if (/bundle|pack|gift|voucher.*(bundle|special)/.test(n)) return { key: "bundle", Icon: Gift };
  if (/sub\s*package|package|paket/.test(n)) return { key: "paket", Icon: Package };
  return { key: "topup", Icon: Gem };
}

export default function GameDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const [game, setGame] = useState<Game | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const { user } = useAuth();
  const [selected, setSelected] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [contact, setContact] = useState<ContactValue>({ kind: "phone", phone: "", country: DEFAULT_COUNTRY });
  const [notes, setNotes] = useState("");
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [claimedVouchers, setClaimedVouchers] = useState<ClaimedVoucher[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"doku" | "wallet" | "paypal" | "wise">("doku");
  // Empty initial so the summary / total stays hidden until the user has
  // actively picked a channel. (Was "QRIS" default — Hera flagged that it
  // made the summary appear before any choice, and when the user ended up
  // switching channels on the DOKU-hosted page the recorded fee drifted
  // from reality. See the notification webhook's admin_fee recompute.)
  const [dokuChannel, setDokuChannel] = useState<string>("");
  // Active payment gateway + its live channel list, fetched from /api/gateway.
  // When the owner flips Settings.active_payment_gateway the picker switches
  // between DOKU and iPaymu without a redeploy. Falls back to DOKU + the
  // bundled activeChannels() list if the fetch fails so checkout never
  // breaks on a transient network blip.
  type GatewayChannelDto = {
    id: string;
    label: string;
    icon: string;
    category: "qris" | "ewallet" | "va" | "retail";
    feeType: "flat" | "pct";
    feeValue: number;
    minAmount?: number;
  };
  const [activeGateway, setActiveGateway] = useState<"doku" | "ipaymu">("doku");
  const [gatewayChannels, setGatewayChannels] = useState<GatewayChannelDto[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/gateway", { cache: "no-store" });
        if (!r.ok) return;
        const j = (await r.json()) as { gateway: "doku" | "ipaymu"; channels: GatewayChannelDto[] };
        if (cancelled) return;
        setActiveGateway(j.gateway);
        setGatewayChannels(j.channels);
      } catch {
        /* keep bundled fallback */
      }
    })();
    return () => { cancelled = true; };
  }, []);
  const [settings, setSettings] = useState<Partial<Record<string, string>>>({});
  const [vip, setVip] = useState<{ isVip: boolean; voucherCode?: string; gameSlugs?: string[] | null } | null>(null);
  // Inline validation flip: stays false until the first Pay attempt, then
  // powers red borders + "Required" labels until the user fills everything.
  const [showErrors, setShowErrors] = useState(false);
  // Derived string for display + API + WA fallback
  const phoneString = contact.kind === "phone" ? toPhoneString(contact) : "";
  const emailString = contact.kind === "email" ? contact.email : "";
  const contactDisplay = contact.kind === "phone"
    ? (contact.phone ? `${contact.country.flag} +${contact.country.dial}${contact.phone.replace(/^0+/, "")}` : "")
    : contact.email;
  const contactValid = contact.kind === "phone"
    ? contact.phone.replace(/\D/g, "").length >= 7
    : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact.email);
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherChecking, setVoucherChecking] = useState(false);
  const [voucherApplied, setVoucherApplied] = useState<{
    code: string;
    discount_type: string;
    discount_value: number;
    max_discount_idr: number | null;
    message: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [showPass, setShowPass] = useState<Record<string, boolean>>({});
  // Sky-via-gift: optional "sudah berteman dgn X" preselect. Only populated
  // for the sky-via-gift page; gifters-that-fit are fetched once a package
  // is selected (finalPrice known). Preselected name goes into formData so
  // it rides along with the existing checkout payload.
  const [gifterOptions, setGifterOptions] = useState<{ name: string; sisa_usd: number }[]>([]);
  const [gifterLoading, setGifterLoading] = useState(false);
  // Sky-via-gift add-on: gifter opens the friendship bracket (10 candles),
  // so the buyer doesn't have to burn their own. +Rp 5,000. Server
  // re-computes the price with the same flag, never trusting the client's
  // total.
  const [addonFriendshipOpened, setAddonFriendshipOpened] = useState(false);

  const ADMIN_WA = "6285183346300";

  // ─── Fetch wallet balance + claimed vouchers for signed-in user ───
  useEffect(() => {
    if (!user) { setWalletBalance(null); setClaimedVouchers([]); setVip(null); return; }
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const headers = { Authorization: `Bearer ${session?.access_token ?? ""}` };
      const [w, v, vipRes] = await Promise.all([
        fetch("/api/wallet", { headers }).then((r) => r.json()),
        fetch("/api/vouchers/mine", { headers }).then((r) => r.json()),
        fetch("/api/me/vip", { headers }).then((r) => r.json()),
      ]);
      setWalletBalance(Number(w.balance_idr ?? 0));
      setClaimedVouchers((v.active ?? []) as ClaimedVoucher[]);
      setVip(vipRes);
    })();
  }, [user]);

  const checkVoucher = async () => {
    const code = voucherCode.trim().toUpperCase();
    if (!code) return;
    if (!selected) {
      toast.warning(t("toast.voucher_pick_pack"));
      return;
    }
    setVoucherChecking(true);
    setVoucherApplied(null);
    try {
      // /api/vouchers/validate replaces direct supabase.from("vouchers")
      // reads so VIP codes can't be probed by anyone who knows the code —
      // the server now enforces vip_mode + claim and per-user usage before
      // revealing anything about the voucher.
      const sessionRes = await supabase.auth.getSession();
      const token = sessionRes.data.session?.access_token;
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          code,
          gameSlug: game?.slug,
          subtotalIdr: selected.price_idr,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        const reason = (payload.error || "").toLowerCase();
        if (reason.includes("not found")) {
          toast.error(t("toast.voucher_not_found_t"), { description: t("toast.voucher_not_found_d") });
        } else if (reason.includes("expired")) {
          toast.error(t("toast.voucher_expired"));
        } else if (reason.includes("fully redeemed")) {
          toast.error(t("toast.voucher_used_up"));
        } else if (reason.includes("minimum")) {
          toast.error(t("toast.voucher_min_buy_t"), { description: payload.error });
        } else if (reason.includes("not claimed")) {
          toast.error("Voucher not claimed", { description: "Claim it on the Coupons page first." });
        } else if (reason.includes("already used")) {
          toast.error("Voucher already used", { description: "Each voucher can only be used once." });
        } else {
          toast.error(payload.error || "Voucher invalid");
        }
        return;
      }
      const v = payload.voucher;
      toast.success(`${t("toast.voucher_applied_t")} (${v.code})`, { description: v.description });
      setVoucherApplied({
        code: v.code,
        discount_type: v.discount_type,
        discount_value: v.discount_value,
        max_discount_idr: v.max_discount_idr,
        message: v.description || "Voucher applied",
      });
    } finally {
      setVoucherChecking(false);
    }
  };

  // Qty hanya aktif buat manual products — UniPlay fulfill satu-per-order
  const isManualProduct = selected?.supplier === "manual";
  const effectiveQty = isManualProduct ? qty : 1;

  // VIP eligibility: user is VIP AND this game is in VIP voucher's game_slugs
  // (or voucher's game_slugs is null = all games).
  const isVipEligibleGame = !!(vip?.isVip && game && (!vip.gameSlugs || vip.gameSlugs.length === 0 || vip.gameSlugs.includes(game.slug)));
  const effectivePriceOf = (p: Product) => (isVipEligibleGame && p.price_vip_idr ? p.price_vip_idr : p.price_idr);

  const selectedPrice = selected ? effectivePriceOf(selected) : 0;
  // Server-side constant mirror — keep in sync with the backend's addon table.
  // Only applies when the game is sky-via-gift AND the buyer ticked the box.
  const SKY_GIFT_FRIENDSHIP_OPEN_IDR = 5000;
  const addonFriendshipPrice =
    game?.slug === "sky-via-gift" && addonFriendshipOpened ? SKY_GIFT_FRIENDSHIP_OPEN_IDR : 0;
  // subtotalBase = just the pack (shown as the "Subtotal / Price" line).
  // subtotal = payable base before voucher — adds the add-on so downstream
  // (voucher min-purchase check, total, voucher %) all count the add-on.
  const subtotalBase = selected ? selectedPrice * effectiveQty : 0;
  const subtotal = subtotalBase + addonFriendshipPrice;

  // VIP savings = selisih NON VIP vs VIP. Hanya ditampilkan di summary kalau
  // user VIP eligible untuk game ini dan produk ini punya price_vip_idr yang
  // beda dari price_idr.
  const vipSaving = selected && isVipEligibleGame && selected.price_vip_idr && selected.price_vip_idr !== selected.price_idr
    ? (selected.price_idr - selected.price_vip_idr) * effectiveQty
    : 0;
  const subtotalNonVip = selected ? selected.price_idr * effectiveQty : 0;

  const discountAmount = (() => {
    if (!voucherApplied || !subtotal) return 0;
    if (voucherApplied.discount_type === "percentage") {
      const d = Math.floor((subtotal * voucherApplied.discount_value) / 100);
      return voucherApplied.max_discount_idr ? Math.min(d, voucherApplied.max_discount_idr) : d;
    }
    return voucherApplied.discount_value;
  })();
  const finalPrice = Math.max(0, subtotal - discountAmount);

  // Admin fee for the currently selected gateway channel (empty until user
  // actively picks one — summary and pay total stay hidden before that).
  // Uses the fetched channel list from /api/gateway so the row we price
  // against matches whichever gateway the server is routing through.
  // Falls back to the bundled DOKU_CHANNELS when the fetch hasn't landed.
  // The fee + eligibility helpers are inlined so they work structurally on
  // either catalogue's row shape.
  const pickerChannels: GatewayChannelDto[] = gatewayChannels ?? activeChannels().map((c) => ({
    id: c.id, label: c.label, icon: c.icon, category: c.category,
    feeType: c.feeType, feeValue: c.feeValue, minAmount: c.minAmount,
  }));
  const computeFeeDto = (c: GatewayChannelDto, base: number) =>
    c.feeType === "flat" ? c.feeValue : Math.ceil(base * c.feeValue);
  const isEligibleDto = (c: GatewayChannelDto, base: number) =>
    !c.minAmount || base >= c.minAmount;
  const currentPickedChannel = dokuChannel
    ? pickerChannels.find((c) => c.id === dokuChannel)
    : undefined;
  const currentChannelFee = paymentMethod === "doku" && currentPickedChannel && isEligibleDto(currentPickedChannel, finalPrice)
    ? computeFeeDto(currentPickedChannel, finalPrice)
    : 0;
  const payableTotal = finalPrice + currentChannelFee;
  // "The user has actively chosen a payment path." Drives summary visibility
  // and the mobile sticky bar's enabled state. DOKU requires an explicit
  // channel click; the other paths resolve once the tab is picked.
  const walletBalanceRef = typeof walletBalance === "number" ? walletBalance : null;
  const paymentPicked =
    !!selected && (
      (paymentMethod === "doku" && !!dokuChannel) ||
      (paymentMethod === "wallet" && walletBalanceRef !== null && walletBalanceRef >= finalPrice) ||
      paymentMethod === "paypal" ||
      paymentMethod === "wise"
    );

  // Load PayPal / Wise / USD-rate settings for the payment picker.
  // Cached at module scope so the second visit is free.
  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  useEffect(() => {
    async function load() {
      const { data: g } = await supabase
        .from("games")
        .select("*")
        .eq("slug", params.slug)
        .eq("is_active", true)
        .single();
      if (g) {
        if ((g as Game).external_url) {
          window.location.href = (g as Game).external_url!;
          return;
        }
        // Explicit column list to keep cost_idr (margin) off the wire —
        // RLS will enforce too once revoke lands, but the client should
        // never ask for it in the first place.
        const { data: p } = await supabase
          .from("products")
          .select("id, game_id, name, amount, unit, price_idr, price_vip_idr, supplier, supplier_sku, notes, is_hot, is_available, sort_order, created_at, updated_at, category")
          .eq("game_id", g.id)
          .eq("is_available", true)
          .order("sort_order", { ascending: true })
          .order("price_idr");
        setGame(g as Game);
        setProducts((p || []) as Product[]);
      }
      setLoading(false);
    }
    load();
  }, [params.slug, router]);

  // Auto-populate locked input fields (e.g. Heartopia's Login Method=Google)
  // so they pass required-field validation without user interaction. User's
  // manually-typed values always win if somehow present.
  useEffect(() => {
    if (!game) return;
    const fields: InputField[] = (game as unknown as { input_fields?: InputField[] }).input_fields || [];
    const defaults: Record<string, string> = {};
    for (const f of fields) {
      if (f.locked && f.options && f.options.length > 0) {
        defaults[f.key] = f.options[0];
      }
    }
    if (Object.keys(defaults).length) {
      setFormData((prev) => ({ ...prev, ...defaults }));
    }
  }, [game]);

  // Sky-via-gift only: fetch gifters who can cover the current cart so we
  // can offer the "sudah berteman dgn X" dropdown. Skips the fetch when no
  // package is picked yet (finalPrice=0) because the server filters by
  // affordability. Clears the preselect if the previously-chosen gifter
  // drops out of the list after a package/voucher change.
  useEffect(() => {
    if (!game || game.slug !== "sky-via-gift" || !selected || finalPrice <= 0) {
      setGifterOptions([]);
      return;
    }
    let cancelled = false;
    setGifterLoading(true);
    fetch(`/api/gifters/list?totalIdr=${finalPrice}`)
      .then((r) => r.json())
      .then((d: { gifters?: { name: string; sisa_usd: number }[] }) => {
        if (cancelled) return;
        const list = d.gifters || [];
        setGifterOptions(list);
        const current = formData.preselected_gifter_name;
        if (current && !list.some((g) => g.name === current)) {
          setFormData((prev) => {
            const { preselected_gifter_name: _drop, ...rest } = prev;
            return rest;
          });
        }
      })
      .catch(() => {
        if (!cancelled) setGifterOptions([]);
      })
      .finally(() => {
        if (!cancelled) setGifterLoading(false);
      });
    return () => { cancelled = true; };
    // formData.preselected_gifter_name intentionally omitted — we only re-fetch
    // when price or selected package changes, not every keystroke/option change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, selected, finalPrice]);

  if (loading) {
    return <div style={{ textAlign: "center", padding: 80, color: "var(--text)", display: "flex", justifyContent: "center", alignItems: "center", gap: 10 }}><Clock size={18} /> {t("status.loading")}</div>;
  }
  if (!game) {
    return (
      <div style={{ textAlign: "center", padding: 80, color: "var(--text)" }}>
        <h2 style={{ fontFamily: "'Fredoka'", marginBottom: 16 }}>{t("status.not_found_title")}</h2>
        <Link href="/" style={{ color: "var(--brand-primary)" }}>{t("nav.back_home")}</Link>
      </div>
    );
  }

  const inputFields: InputField[] = Array.isArray(game.instructions as unknown)
    ? []
    : ((game as unknown as { input_fields?: InputField[] }).input_fields || []);

  // Resolve a field's display label, swapping it via `labels_by` when the
  // referenced field already has a value. Keeps the DB schema generic so
  // the one dynamic-label game (sky-via-login) doesn't need slug-specific
  // branches in the render path.
  const resolveLabel = (f: InputField): string => {
    if (f.labels_by) {
      const refVal = formData[f.labels_by.field];
      if (refVal && f.labels_by.map[refVal]) return f.labels_by.map[refVal];
    }
    return f.label;
  };

  // Is this field currently visible given the selected product? Fields
  // with `only_if_product_contains` stay hidden until the buyer picks a
  // product whose name matches one of the listed substrings. No product
  // selected = conditional field hidden; non-conditional fields always
  // visible.
  const isFieldVisible = (f: InputField): boolean => {
    if (!f.only_if_product_contains || f.only_if_product_contains.length === 0) return true;
    if (!selected) return false;
    const name = (selected.name || "").toLowerCase();
    return f.only_if_product_contains.some((s) => name.includes(s.toLowerCase()));
  };

  const visibleFields = inputFields.filter(isFieldVisible);

  // ─── Validate order inputs ───
  const validateInputs = (): string | null => {
    if (!selected) return t("validate.pick_pack");
    if (!contactValid) return t("validate.phone_required");
    // Only validate fields that are currently visible — a hidden
    // conditional field (e.g. Canva Email for an Owner variant) must not
    // block checkout.
    for (const f of visibleFields) {
      const val = formData[f.key]?.trim() || "";
      if (f.required && !val) return `${t("validate.field_required")} ${resolveLabel(f)}`;
      if (f.pattern && val && !new RegExp(f.pattern).test(val)) {
        return f.pattern_message || `${resolveLabel(f)}: invalid format`;
      }
    }
    // Payment method / channel must be an active pick — the summary + total
    // only render after this is true, and we don't want Pay to no-op if the
    // user hits it from the sticky bar before clicking a channel.
    if (paymentMethod === "doku" && !dokuChannel) return "Please pick a payment channel";
    return null;
  };

  // Inline validation helpers: nothing shown until the first Pay attempt.
  // Per-field errors clear automatically as the user fills things in.
  const fieldError = (f: InputField): string | null => {
    if (!showErrors) return null;
    const val = formData[f.key]?.trim() || "";
    if (f.required && !val) return "Required";
    if (f.pattern && val && !new RegExp(f.pattern).test(val)) {
      return f.pattern_message || "Invalid format";
    }
    return null;
  };
  const packageError = showErrors && !selected ? "Please select a package" : null;
  const contactError = showErrors && !contactValid ? "WhatsApp number required (min 9 digits)" : null;

  // ─── Primary checkout: DOKU Checkout OR Wallet ───
  const handlePayNow = async () => {
    const err = validateInputs();
    if (err) {
      setShowErrors(true);
      toast.warning("Please fill in the required fields");
      return;
    }
    setShowErrors(false);
    if (paying) return;

    // Wallet-specific guards (only if user chose wallet)
    if (paymentMethod === "wallet") {
      if (!user) { toast.warning("Log in first to pay with your balance"); return; }
      if (walletBalance === null || walletBalance < finalPrice) {
        toast.error("Insufficient balance", { description: `Need ${fmtIDR(finalPrice)} · Top up at /saldo` });
        return;
      }
    }

    setPaying(true);
    const loadingToast = toast.loading(t("toast.creating_order"));
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;

      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers,
        body: JSON.stringify({
          gameSlug: game!.slug,
          productId: selected!.id,
          phone: phoneString || undefined,
          email: emailString || undefined,
          customData: formData,
          notes: notes || undefined,
          voucherCode: voucherApplied?.code || undefined,
          qty: effectiveQty,
          paymentMethod,
          // The picker fills dokuChannel state regardless of which gateway
          // is live; the server picks the right field by active gateway.
          // Sending both when gateway=ipaymu is harmless — the server
          // only reads ipaymuChannel in that branch.
          dokuChannel: paymentMethod === "doku" && activeGateway === "doku" ? dokuChannel : undefined,
          ipaymuChannel: paymentMethod === "doku" && activeGateway === "ipaymu" ? dokuChannel : undefined,
          addonFriendshipOpened: game?.slug === "sky-via-gift" ? addonFriendshipOpened : undefined,
        }),
      });

      const data = await res.json();
      toast.dismiss(loadingToast);

      if (!res.ok) {
        toast.error(t("toast.order_create_fail_t"), { description: data.error || t("toast.order_create_fail_d") });
        return;
      }

      // ─── Wallet branch: order is already paid, bounce to status page ───
      if (data.paid) {
        toast.success(t("toast.payment_success"), { description: `Balance remaining: ${fmtIDR(data.newBalance ?? 0)}` });
        window.location.href = `/order/${data.orderCode}?status=success`;
        return;
      }

      // ─── PayPal / Wise: manual flow. Order is pending_payment with
      //     payment_method=paypal|wise; the status page shows transfer
      //     instructions and a "claim paid" button. No redirect.
      if (data.manual) {
        window.location.href = `/order/${data.orderCode}`;
        return;
      }

      // ─── DOKU Checkout branch — redirect to DOKU-hosted payment page.
      // DOKU handles the entire payment UI; auto_redirect: true brings the
      // user back to our callback URL (/order/<code>) after they finish or
      // abandon. The notification webhook carries the final status.
      if (!data.paymentUrl) {
        toast.error(t("toast.order_create_fail_t"), { description: data.error || t("toast.order_create_fail_d") });
        return;
      }
      window.location.href = data.paymentUrl;
    } catch (e) {
      console.error(e);
      toast.dismiss(loadingToast);
      toast.error(t("toast.network_err_t"), { description: t("toast.network_err_d") });
    } finally {
      setPaying(false);
    }
  };

  return (
    <>
      <SiteNav />

      <div className="game-detail-wrap">
        {/* Game Hero + badges inline */}
        {(() => {
          const hasUniplayProduct = products.some((p) => p.supplier === "uniplay");
          const isInstant = hasUniplayProduct;
          return (
            <div
              style={{
                display: "flex",
                gap: 20,
                alignItems: "center",
                padding: 24,
                background: "#ffffff",
                border: "1px solid #e2e8ff",
                borderRadius: 20,
                marginBottom: 28,
                color: "var(--text)",
                boxShadow: "0 12px 36px rgba(15,23,42,.22)",
              }}
            >
              <div
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 18,
                  backgroundImage: game.image_url ? `url(${game.image_url})` : "linear-gradient(135deg,#1a52b8,#4a8dff)",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2.5rem",
                  flexShrink: 0,
                  boxShadow: "0 8px 24px rgba(0,0,0,.3)",
                }}
              >
                {!game.image_url && game.icon_emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Badges row ABOVE title — all unified blue */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  {[
                    { Icon: CheckCircle2, label: t("badge.distributor") },
                    // sky-via-gift uses a scheduled 72h delivery (Sky's own
                    // friendship-bracket rule), so showing "Instant Top-Up"
                    // or the generic "Process 0-120 Minutes" badge misleads
                    // the buyer. Owner spec 2026-12-03.
                    game.slug === "sky-via-gift"
                      ? { Icon: Clock, label: t("badge.scheduled_72h") }
                      : { Icon: isInstant ? Zap : Clock, label: isInstant ? t("badge.instant") : t("badge.manual") },
                    { Icon: Lock, label: t("badge.secure") },
                  ].map((b, i) => (
                    <span
                      key={i}
                      style={{
                        padding: "4px 10px",
                        background: "linear-gradient(135deg,rgba(123,195,255,.22),rgba(123,195,255,.12))",
                        border: "1px solid rgba(123,195,255,.5)",
                        borderRadius: 99,
                        color: "#1a52b8",
                        fontSize: ".72rem",
                        fontWeight: 800,
                        letterSpacing: ".02em",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <b.Icon size={12} strokeWidth={2.5} />
                      {b.label}
                    </span>
                  ))}
                </div>
                <h1
                  style={{
                    fontFamily: "'Fredoka'",
                    fontSize: "clamp(1.4rem,2.6vw,2rem)",
                    fontWeight: 700,
                    lineHeight: 1.1,
                    marginBottom: 4,
                  }}
                >
                  {game.name}
                </h1>
                <div style={{ fontSize: ".82rem", opacity: 0.8, fontWeight: 600 }}>{game.publisher || "—"}</div>
              </div>
            </div>
          );
        })()}

        {/* VIP banner — kalau user VIP + game eligible, show diskon aktif */}
        {isVipEligibleGame && (
          <div
            style={{
              marginBottom: 24,
              padding: "14px 18px",
              borderRadius: 14,
              background: "linear-gradient(135deg,#fbbf24,var(--warn),#d97706)",
              color: "#fff",
              boxShadow: "0 8px 24px rgba(245,158,11,.35)",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <Star size={22} fill="#fff" />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: ".95rem", fontFamily: "'Fredoka'" }}>VIP Member Active</div>
              <div style={{ fontSize: ".78rem", opacity: .95, fontWeight: 600 }}>
                Prices on this game use your VIP rate automatically ({vip?.voucherCode})
              </div>
            </div>
          </div>
        )}

        {/* Only show instructions if NOT just a website URL (sync sets "Website: ..." which is noise) */}
        {game.instructions && !/^(website:|https?:\/\/)/i.test(game.instructions.trim()) && (
          <div
            style={{
              padding: "14px 18px",
              background: "rgba(255,255,255,.95)",
              border: "1.5px solid rgba(123,195,255,.5)",
              borderRadius: 12,
              color: "#1e40af",
              fontSize: ".82rem",
              fontWeight: 600,
              marginBottom: 24,
              lineHeight: 1.5,
              boxShadow: "0 4px 14px rgba(15,23,42,.1)",
            }}
          >
            <Lightbulb size={14} style={{ display: "inline", verticalAlign: "-3px", marginRight: 6 }} />{game.instructions}
          </div>
        )}

        {/* Sky-via-gift schedule notice. Sky's own rule: a newly added friend
            can only receive gifts 72h after the friend request is accepted
            (the friendship bracket must unlock first). Spell that out here so
            the generic "instant delivery" framing elsewhere on the page / in
            the footer doesn't mislead the buyer. Visual matches the VIP
            banner (amber gradient + white ink) because the lighter amber
            fill the earlier version used didn't clear WCAG AA against the
            dark blue page background (CCH report 2026-12-03). */}
        {game.slug === "sky-via-gift" && (
          <div
            style={{
              padding: "14px 18px",
              background: "linear-gradient(135deg,#fbbf24,var(--warn),#d97706)",
              borderRadius: 12,
              color: "#fff",
              fontSize: ".86rem",
              fontWeight: 600,
              marginBottom: 24,
              lineHeight: 1.5,
              boxShadow: "0 8px 24px rgba(245,158,11,.35)",
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
            }}
          >
            <Clock size={20} strokeWidth={2.4} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{t("gift.schedule_notice")}</span>
          </div>
        )}

        {/* minmax(0, 1fr) is the fix for CSS grid's default behaviour of
            expanding to the max-content size of the widest child. Without
            it, a wide element inside (e.g. a wrapping rule / long chip /
            inline svg) blows the single column past the viewport on mobile
            and every input and card overflows the right edge. */}
        <div style={{ display: "grid", gap: 20, gridTemplateColumns: "minmax(0, 1fr)" }}>
          <div style={{ minWidth: 0 }}>
            {/* No fields expected: either the game has no input_fields
                defined (e.g. app-capcut-pro, app-alight-motion) or the
                selected product filters all conditional fields away
                (e.g. a Canva Owner variant). Show a short notice so the
                buyer knows the seller delivers the account manually
                after payment, instead of leaving a blank area. */}
            {inputFields.length === 0 || (selected && visibleFields.length === 0) ? (
              <div
                style={{
                  padding: 18,
                  background: "#ffffff",
                  border: "1px solid #e2e8ff",
                  borderRadius: 16,
                  marginBottom: 20,
                  color: "var(--text)",
                  boxShadow: "0 10px 30px rgba(15,23,42,.18)",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 12,
                }}
              >
                <Package size={18} strokeWidth={2.2} style={{ color: "var(--brand-primary)", flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: ".86rem", lineHeight: 1.55, fontWeight: 500 }}>
                  {t("detail.no_fields_notice")}
                </div>
              </div>
            ) : null}
            {/* Step 1: Input */}
            {visibleFields.length > 0 && (
              <div
                style={{
                  padding: 22,
                  background: "#ffffff",
                  border: "1px solid #e2e8ff",
                  borderRadius: 16,
                  marginBottom: 20,
                  color: "var(--text)",
                  boxShadow: "0 10px 30px rgba(15,23,42,.18)",
                }}
              >
                <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1.1rem", marginBottom: 14 }}>
                  {t("detail.step_input")}
                </h3>
                <div style={{ display: "grid", gap: 12, gridTemplateColumns: "minmax(0, 1fr)" }}>
                  {visibleFields.map((f) => {
                    const err = fieldError(f);
                    const dynLabel = resolveLabel(f);
                    return (
                    <div key={f.key}>
                      <label
                        style={{ display: "block", fontSize: ".78rem", fontWeight: 700, marginBottom: 6, color: "var(--text-2)" }}
                      >
                        {dynLabel}
                      </label>
                      {(() => {
                        const isPassword = f.type === "password";
                        const isShown = showPass[f.key];
                        const effType = isPassword && isShown ? "text" : (f.type || "text");
                        const hasOptions = Array.isArray(f.options) && f.options.length > 0;
                        // Locked fields (e.g. Heartopia Login Method = Google
                        // when Google is the only method) render as a non-
                        // interactive read-only pill so it's obvious the choice
                        // is already made, not just an empty dropdown with one
                        // row to click.
                        const isLocked = !!f.locked && hasOptions;
                        const lockedValue = isLocked ? (f.options?.[0] ?? "") : "";
                        const sharedStyle = {
                          width: "100%",
                          padding: isPassword ? "12px 44px 12px 14px" : "12px 14px",
                          borderRadius: 10,
                          background: err ? "#fff1f2" : "#f8fafc",
                          border: err ? "1.5px solid var(--danger)" : "1px solid #e2e8ff",
                          color: "var(--text)",
                          fontFamily: "inherit",
                          fontSize: ".88rem",
                          fontWeight: 600,
                        } as const;
                        // Input focus state. CSS-only via className so keyboard
                        // users see a visible focus ring. Previously outline:
                        // none shipped with nothing in its place, which failed
                        // the web-audit focus check on both User ID and Server
                        // ID inputs.
                        const fieldClass = "detail-field";
                        return (
                          <div style={{ position: "relative" }}>
                            {isLocked ? (
                              <div
                                style={{
                                  ...sharedStyle,
                                  background: "#eef2ff",
                                  color: "var(--text-2)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 10,
                                  cursor: "not-allowed",
                                }}
                                aria-label={`${dynLabel}: ${lockedValue} (locked)`}
                              >
                                <span>{lockedValue}</span>
                                <Lock size={14} color="var(--text-dim)" aria-hidden />
                              </div>
                            ) : hasOptions ? (
                              <select
                                value={formData[f.key] || ""}
                                onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                                className={fieldClass}
                                style={{
                                  ...sharedStyle,
                                  appearance: "none",
                                  backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")",
                                  backgroundRepeat: "no-repeat",
                                  backgroundPosition: "right 14px center",
                                  paddingRight: 36,
                                  cursor: "pointer",
                                }}
                              >
                                <option value="" disabled>{f.placeholder || "Choose one…"}</option>
                                {f.options!.map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            ) : (
                            <input
                              type={effType}
                              inputMode={f.inputmode || (f.type === "email" ? "email" : undefined)}
                              placeholder={f.placeholder || ""}
                              value={formData[f.key] || ""}
                              onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                              className={fieldClass}
                              style={sharedStyle}
                            />
                            )}
                            {isPassword && (
                              <button
                                type="button"
                                aria-label={isShown ? t("detail.hide_pass") : t("detail.show_pass")}
                                title={isShown ? t("detail.hide_pass") : t("detail.show_pass")}
                                onClick={() => setShowPass((s) => ({ ...s, [f.key]: !s[f.key] }))}
                                style={{
                                  position: "absolute",
                                  right: 8,
                                  top: "50%",
                                  transform: "translateY(-50%)",
                                  width: 32,
                                  height: 32,
                                  borderRadius: 8,
                                  border: 0,
                                  background: "transparent",
                                  color: "var(--text-dim)",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                {isShown ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            )}
                          </div>
                        );
                      })()}
                      {f.hint && (
                        <div style={{ marginTop: 6, fontSize: ".72rem", color: "#b45309", fontWeight: 600, display: "flex", alignItems: "flex-start", gap: 4, lineHeight: 1.4 }}>
                          <Lightbulb size={12} style={{ marginTop: 2, flexShrink: 0 }} />
                          <span>{f.hint}</span>
                        </div>
                      )}
                      {err && (
                        <div style={{ marginTop: 6, fontSize: ".72rem", color: "#dc2626", fontWeight: 700 }}>
                          {err}
                        </div>
                      )}
                    </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Pick denom — with category filter */}
            {(() => {
              // Compute categories present in this game's products.
              // Keep insertion order (= DB sort_order) so sections match
              // UniPlay's own ordering (Special Item first on games like MLBB/FF).
              const cats = new Map<string, { Icon: LucideIcon; count: number; label?: string }>();
              for (const p of products) {
                const c = categorizeProduct(p.name, p.category);
                const cur = cats.get(c.key);
                if (cur) cur.count++;
                else cats.set(c.key, { Icon: c.Icon, count: 1, label: c.label });
              }
              const catList = Array.from(cats.entries()).map(([key, v]) => ({ key, ...v }));
              const activeCat = selectedCategory ?? catList[0]?.key ?? null;
              const filtered = activeCat
                ? products.filter((p) => categorizeProduct(p.name, p.category).key === activeCat)
                : products;

              return (
                <div
                  style={{
                    padding: 22,
                    background: "#ffffff",
                    border: packageError ? "1.5px solid var(--danger)" : "1px solid #e2e8ff",
                    borderRadius: 16,
                    marginBottom: 20,
                    color: "var(--text)",
                    boxShadow: "0 10px 30px rgba(15,23,42,.18)",
                  }}
                >
                  <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1.1rem", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                    {t("detail.step_pack")}
                  </h3>
                  {packageError && (
                    <div style={{ marginBottom: 10, fontSize: ".78rem", color: "#dc2626", fontWeight: 700 }}>
                      {packageError}
                    </div>
                  )}

                  {/* Category filter pills — horizontal scroll on mobile
                      (snap-start each pill) so 10+ categories don't wrap into
                      5 rows of chrome. Wraps normally on desktop. */}
                  {catList.length > 1 && (
                    <div
                      className="cat-pill-strip"
                      style={{
                        display: "flex",
                        gap: 8,
                        marginBottom: 16,
                        paddingBottom: 14,
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      {catList.map((c) => {
                        const on = c.key === activeCat;
                        const imgUrl = CATEGORY_ICON_URLS[c.key];
                        return (
                          <button
                            key={c.key}
                            onClick={() => { setSelectedCategory(c.key); setSelected(null); }}
                            style={{
                              padding: "8px 14px",
                              borderRadius: 99,
                              border: on ? "1.5px solid transparent" : "1px solid #e2e8ff",
                              background: on
                                ? "linear-gradient(135deg,var(--surface-base),var(--brand-primary-dark),#1a52b8)"
                                : "#fff",
                              color: on ? "#fff" : "#1e293b",
                              boxShadow: on ? "0 4px 12px rgba(26,82,184,.4)" : "none",
                              fontFamily: "inherit",
                              fontSize: ".82rem",
                              fontWeight: 800,
                              cursor: "pointer",
                              transition: ".15s",
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            {imgUrl ? (
                              <img src={imgUrl} alt="" style={{ width: 20, height: 20, objectFit: "contain", borderRadius: 4 }} />
                            ) : (
                              <c.Icon size={16} strokeWidth={2.2} />
                            )}
                            <span>{c.label ?? t(`pack.${c.key}`)}</span>
                            <span style={{ opacity: on ? .85 : .7, fontSize: ".72rem" }}>({c.count})</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {filtered.length === 0 ? (
                    <div style={{
                      textAlign: "center",
                      padding: "28px 20px",
                      background: "#fff7ed",
                      border: "1.5px dashed #fdba74",
                      borderRadius: 12,
                      color: "#9a3412",
                      fontSize: ".88rem",
                      fontWeight: 700,
                    }}>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                        <Ban size={18} /> Out of stock. All options are unavailable right now.
                      </div>
                      <br />
                      <span style={{ fontWeight: 600, fontSize: ".78rem", opacity: .85 }}>
                        Stock is being restocked. Please check again in 15 to 60 minutes.
                      </span>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "grid",
                        gap: 10,
                        gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))",
                      }}
                    >
                      {filtered.map((p) => {
                        const isSelected = selected?.id === p.id;
                        const cat = categorizeProduct(p.name, p.category);
                        const itemImg = CATEGORY_ICON_URLS[cat.key];
                        return (
                          <button
                            key={p.id}
                            onClick={() => setSelected(p)}
                            style={{
                              padding: "12px 14px",
                              borderRadius: 12,
                              border: isSelected ? "2px solid var(--brand-primary)" : "1px solid #e2e8ff",
                              background: isSelected ? "linear-gradient(135deg,#eff6ff,#dbeafe)" : "#f8fafc",
                              color: "var(--text)",
                              cursor: "pointer",
                              fontFamily: "inherit",
                              textAlign: "left",
                              transition: ".15s",
                              boxShadow: isSelected ? "0 0 0 3px rgba(34,114,220,.18)" : "none",
                              position: "relative",
                              display: "flex",
                              alignItems: "center",
                              gap: 12,
                            }}
                          >
                            {p.is_hot && (
                              <span
                                style={{
                                  position: "absolute",
                                  top: -6,
                                  right: -6,
                                  background: "linear-gradient(135deg,var(--danger),var(--warn))",
                                  color: "#fff",
                                  fontSize: ".55rem",
                                  fontWeight: 900,
                                  padding: "3px 7px",
                                  borderRadius: 99,
                                }}
                              >
                                <Flame size={9} style={{ display: "inline", verticalAlign: "-1px" }} /> HOT
                              </span>
                            )}
                            <div
                              style={{
                                width: 42,
                                height: 42,
                                flexShrink: 0,
                                borderRadius: 10,
                                background: isSelected
                                  ? "linear-gradient(135deg,#2970ff,#1a52b8)"
                                  : "linear-gradient(135deg,#e0eefe,#f0e7fd)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1.3rem",
                                overflow: "hidden",
                              }}
                            >
                              {itemImg ? (
                                <img src={itemImg} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                              ) : (
                                <cat.Icon size={20} strokeWidth={2.2} color={isSelected ? "#fff" : "var(--brand-primary)"} />
                              )}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: ".9rem",
                                  fontWeight: 700,
                                  color: "var(--text)",
                                  lineHeight: 1.25,
                                  marginBottom: 2,
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {p.name}
                              </div>
                              <div
                                style={{
                                  fontSize: ".95rem",
                                  fontWeight: 800,
                                  color: "#1a52b8",
                                  letterSpacing: "-.01em",
                                  display: "flex",
                                  alignItems: "baseline",
                                  gap: 6,
                                }}
                              >
                                {fmtIDR(effectivePriceOf(p))}
                                {isVipEligibleGame && p.price_vip_idr && p.price_vip_idr !== p.price_idr && (
                                  <span style={{ fontSize: ".65rem", fontWeight: 600, color: "var(--text-mute)", textDecoration: "line-through" }}>
                                    {fmtIDR(p.price_idr)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Qty selector — manual products only */}
            {selected && isManualProduct && (
              <div
                style={{
                  padding: 22,
                  background: "#ffffff",
                  border: "1px solid #e2e8ff",
                  borderRadius: 16,
                  color: "var(--text)",
                  boxShadow: "0 10px 30px rgba(15,23,42,.18)",
                  marginBottom: 20,
                }}
              >
                <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1.1rem", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                  <Package size={14} /> {t("detail.qty")}
                </h3>
                <div style={{ fontSize: ".75rem", color: "var(--text-dim)", marginBottom: 12, fontWeight: 600 }}>
                  Need more than one? Just set the quantity. We process them in one batch.
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    style={{
                      width: 44, height: 44, borderRadius: 10,
                      border: "1px solid #e2e8ff",
                      background: qty <= 1 ? "#f1f5f9" : "#fff",
                      color: qty <= 1 ? "#cbd5e1" : "var(--text)",
                      cursor: qty <= 1 ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "inherit",
                    }}
                  >
                    <Minus size={18} />
                  </button>
                  <div
                    style={{
                      minWidth: 60, textAlign: "center",
                      fontSize: "1.3rem", fontWeight: 800, color: "var(--text)",
                      fontFamily: "'Fredoka'",
                    }}
                  >
                    {qty}
                  </div>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(100, q + 1))}
                    disabled={qty >= 100}
                    style={{
                      width: 44, height: 44, borderRadius: 10,
                      border: "1px solid #e2e8ff",
                      background: qty >= 100 ? "#f1f5f9" : "#fff",
                      color: qty >= 100 ? "#cbd5e1" : "var(--text)",
                      cursor: qty >= 100 ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "inherit",
                    }}
                  >
                    <Plus size={18} />
                  </button>
                  <div style={{ marginLeft: "auto", fontSize: ".9rem", fontWeight: 700, color: "var(--text-dim)" }}>
                    {qty} × {fmtIDR(selectedPrice)} = <span style={{ color: "#1a52b8", fontWeight: 800 }}>{fmtIDR(subtotal)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Contact: WhatsApp (w/ country code) or Email */}
            <div style={contactError ? { border: "1.5px solid var(--danger)", borderRadius: 16, padding: 2 } : undefined}>
              <ContactInput value={contact} onChange={setContact} />
            </div>
            {contactError && (
              <div style={{ marginTop: 6, fontSize: ".78rem", color: "#dc2626", fontWeight: 700 }}>
                {contactError}
              </div>
            )}

            {/* Sky-via-gift: preselect gifter (optional).
                Shows only for sky-via-gift and only once a package has been
                picked — so the list is already filtered to gifters who can
                actually cover this cart. Picking X = skip the 72h wait
                (admin still has to send, but no friend-request round-trip). */}
            {game.slug === "sky-via-gift" && selected && (
              <div
                style={{
                  padding: 22,
                  background: "#ffffff",
                  border: "1.5px solid rgba(37,99,235,.25)",
                  borderRadius: 16,
                  color: "var(--text)",
                  boxShadow: "0 10px 30px rgba(15,23,42,.18)",
                  marginBottom: 20,
                }}
              >
                <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1.1rem", marginBottom: 6 }}>
                  <Gift size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }} /> Already friends with a gifter?{" "}
                  <span style={{ fontSize: ".7rem", opacity: .7, fontFamily: "inherit" }}>(optional)</span>
                </h3>
                <p style={{ fontSize: ".78rem", color: "var(--text-2)", marginBottom: 10, lineHeight: 1.5 }}>
                  If one of our gifters is already on your Sky friend list, pick them here — we can send the gift right away without the 72-hour wait.
                </p>
                {gifterLoading ? (
                  <div style={{ fontSize: ".78rem", color: "var(--text-dim)", padding: "10px 0" }}>
                    <Clock size={12} style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }} /> Loading gifters…
                  </div>
                ) : gifterOptions.length === 0 ? (
                  <div style={{ fontSize: ".78rem", color: "var(--text-dim)", padding: "10px 0" }}>
                    No gifter available to preselect right now — the admin will assign one automatically.
                  </div>
                ) : (
                  <select
                    value={formData.preselected_gifter_name || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, preselected_gifter_name: e.target.value })
                    }
                    className="detail-field"
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      paddingRight: 36,
                      borderRadius: 10,
                      background: "#f8fafc",
                      border: "1px solid #e2e8ff",
                      color: "var(--text)",
                      fontFamily: "inherit",
                      fontSize: ".88rem",
                      fontWeight: 600,
                      appearance: "none",
                      backgroundImage:
                        "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 14px center",
                      cursor: "pointer",
                    }}
                  >
                    <option value="">Not friends yet — admin picks automatically</option>
                    {gifterOptions.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                )}

                {/* Friendship-opening add-on. In Sky the bracket costs 10
                    candles to unlock from either side. Buyers who don't want
                    to burn their own candles pay Rp 5k and the gifter opens
                    it. The server re-checks the price with the same flag, so
                    this checkbox can't be gamed from devtools. */}
                <label
                  style={{
                    marginTop: 14,
                    padding: "12px 14px",
                    borderRadius: 10,
                    background: addonFriendshipOpened ? "#eef4ff" : "#f8fafc",
                    border: addonFriendshipOpened
                      ? "1.5px solid rgba(37,99,235,.5)"
                      : "1px solid #e2e8ff",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    cursor: "pointer",
                    userSelect: "none",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={addonFriendshipOpened}
                    onChange={(e) => setAddonFriendshipOpened(e.target.checked)}
                    style={{ marginTop: 3, accentColor: "var(--brand-primary)", cursor: "pointer" }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: ".86rem", fontWeight: 700, color: "var(--text)" }}>
                      Gifter opens the friendship (+Rp 5,000)
                    </div>
                    <div style={{ fontSize: ".75rem", color: "var(--text-2)", marginTop: 3, lineHeight: 1.45 }}>
                      Costs the gifter 10 candles to unlock the friendship bracket. Pick this if you don't want to spend your own candles.
                    </div>
                  </div>
                </label>
              </div>
            )}

            {/* Voucher Code */}
            <div
              style={{
                padding: 22,
                background: "#ffffff",
                border: "1.5px solid rgba(168,85,247,.35)",
                borderRadius: 16,
                color: "var(--text)",
                boxShadow: "0 10px 30px rgba(15,23,42,.18)",
                marginBottom: 20,
              }}
            >
              <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1.1rem", marginBottom: 6 }}>
                <Ticket size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }} /> {t("detail.voucher")} <span style={{ fontSize: ".7rem", opacity: .7, fontFamily: "inherit" }}>({t("detail.optional")})</span>
              </h3>

              {/* Claimed voucher picker (logged-in users with claims) */}
              {user && claimedVouchers.length > 0 && !voucherApplied && (
                <div style={{ marginBottom: 10 }}>
                  <label style={{ fontSize: ".72rem", color: "#475569", fontWeight: 700, display: "block", marginBottom: 4 }}>
                    My vouchers
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      setVoucherCode(e.target.value);
                      // Trigger validation after state update
                      setTimeout(() => checkVoucher(), 0);
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "#faf5ff",
                      border: "1.5px solid rgba(168,85,247,.35)",
                      color: "var(--text)",
                      fontFamily: "inherit",
                      fontSize: ".85rem",
                      fontWeight: 700,
                      outline: "none",
                      cursor: "pointer",
                    }}
                  >
                    <option value="">Select from {claimedVouchers.length} voucher{claimedVouchers.length === 1 ? "" : "s"}</option>
                    {claimedVouchers.map((c) => {
                      const v = c.voucher;
                      const label = v.discount_type === "percentage"
                        ? `${v.discount_value}% OFF`
                        : `Rp ${Number(v.discount_value).toLocaleString("id-ID")}`;
                      const minLabel = v.min_purchase_idr ? ` · min ${fmtIDR(v.min_purchase_idr)}` : "";
                      return (
                        <option key={c.voucher_code} value={c.voucher_code}>
                          {v.code} — {label}{minLabel}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <div style={{ display: "flex", gap: 8 }}>
                <input
                  type="text"
                  placeholder={t("ph.voucher")}
                  value={voucherCode}
                  onChange={(e) => {
                    setVoucherCode(e.target.value.toUpperCase());
                    if (voucherApplied) setVoucherApplied(null);
                  }}
                  disabled={!!voucherApplied}
                  style={{
                    flex: 1,
                    padding: "12px 14px",
                    borderRadius: 10,
                    background: "#f8fafc",
                    border: "1.5px solid rgba(168,85,247,.35)",
                    color: "var(--text)",
                    fontFamily: "inherit",
                    fontSize: ".9rem",
                    fontWeight: 700,
                    outline: "none",
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                  }}
                />
                {voucherApplied ? (
                  <button
                    onClick={() => { setVoucherApplied(null); setVoucherCode(""); }}
                    style={{
                      padding: "0 18px",
                      borderRadius: 10,
                      border: 0,
                      background: "var(--danger)",
                      color: "#fff",
                      fontFamily: "inherit",
                      fontWeight: 800,
                      fontSize: ".85rem",
                      cursor: "pointer",
                    }}
                  >
                    {t("detail.voucher_cancel")}
                  </button>
                ) : (
                  <button
                    onClick={checkVoucher}
                    disabled={voucherChecking || !voucherCode.trim()}
                    style={{
                      padding: "0 22px",
                      borderRadius: 10,
                      border: 0,
                      background: voucherCode.trim()
                        ? "linear-gradient(135deg,#7e22ce,#be185d)"
                        : "#cbd5e1",
                      color: voucherCode.trim() ? "#fff" : "#1e293b",
                      fontFamily: "inherit",
                      fontWeight: 800,
                      fontSize: ".9rem",
                      cursor: voucherCode.trim() ? "pointer" : "not-allowed",
                      opacity: voucherCode.trim() ? 1 : 0.7,
                    }}
                  >
                    {voucherChecking ? "…" : t("detail.voucher_check")}
                  </button>
                )}
              </div>
              {voucherApplied && (
                <div
                  style={{
                    marginTop: 10,
                    padding: "8px 12px",
                    borderRadius: 8,
                    background: "rgba(16,185,129,.2)",
                    border: "1.5px solid rgba(16,185,129,.4)",
                    fontSize: ".78rem",
                    color: "#6ee7b7",
                    fontWeight: 700,
                  }}
                >
                  <CheckCircle2 size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }} /> {voucherApplied.message} — {t("detail.voucher_save")} {fmtIDR(discountAmount)}
                </div>
              )}
            </div>

            {/* Order Notes */}
            <div
              style={{
                padding: 22,
                background: "#ffffff",
                border: "1px solid #e2e8ff",
                borderRadius: 16,
                color: "var(--text)",
                boxShadow: "0 10px 30px rgba(15,23,42,.18)",
              }}
            >
              <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1.1rem", marginBottom: 6 }}>
                <Pencil size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }} /> {t("detail.notes")} <span style={{ fontSize: ".7rem", opacity: .7, fontFamily: "inherit" }}>({t("detail.optional")})</span>
              </h3>
              <div style={{ fontSize: ".75rem", color: "var(--text-dim)", marginBottom: 10, fontWeight: 600 }}>
                {t("detail.notes_hint")}
              </div>
              <textarea
                placeholder={t("ph.notes")}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={300}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: "#f8fafc",
                  border: "1px solid #e2e8ff",
                  color: "var(--text)",
                  fontFamily: "inherit",
                  fontSize: ".88rem",
                  fontWeight: 600,
                  outline: "none",
                  resize: "vertical",
                  minHeight: 70,
                }}
              />
              <div style={{ fontSize: ".72rem", color: "var(--text-dim)", marginTop: 4, textAlign: "right" }}>
                {notes.length}/300
              </div>
            </div>
          </div>

          {/* Payment first, summary last. Hera reported the old layout
              (summary on top, picker below) misled users: they'd see a
              finalized-looking total before touching the payment picker,
              and if they later switched methods on the DOKU-hosted page
              the recorded admin_fee drifted from reality (the webhook
              now recomputes it from the channel DOKU actually settles).
              The new order forces an explicit channel click before any
              total renders, and the summary that follows carries the
              fee for *that* channel. */}
          <div
              style={{
                padding: 22,
                background: "#ffffff",
                border: "1px solid #c7d4f0",
                borderRadius: 16,
                color: "var(--text)",
                boxShadow: "0 14px 40px rgba(15,23,42,.25)",
                animation: "fadeInUp .35s ease",
              }}
            >
              <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1rem", marginBottom: 14 }}>
                <CreditCard size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }} /> Payment Method
              </h3>

              {/* Payment Method Picker — 3 tabs: LOCAL / INTERNATIONAL /
                  WALLET. LOCAL = DOKU auto-checkout (QRIS, VA, E-wallet, CC);
                  INTERNATIONAL = PayPal (USD + fee) or Wise (IDR), both
                  manual confirmation by admin; WALLET = existing Skyra
                  balance, only when logged-in with enough credit.
                  data-payment-picker: css anchor for scroll-margin-top so
                  programmatic scrolls stop below the sticky nav. */}
              <div data-payment-picker />
              {(() => {
                const paypal = computePayPalAmount(finalPrice, settings);
                const activeTab: "local" | "international" | "wallet" =
                  paymentMethod === "wallet" ? "wallet"
                  : paymentMethod === "paypal" || paymentMethod === "wise" ? "international"
                  : "local";
                const walletReady = user && walletBalance !== null && walletBalance >= finalPrice;
                const tabBtn = (id: "local" | "international" | "wallet", label: string, enabled = true, onClick?: () => void) => (
                  <button
                    key={id}
                    type="button"
                    disabled={!enabled}
                    onClick={() => {
                      if (!enabled) return;
                      if (onClick) onClick();
                      else if (id === "local") setPaymentMethod("doku");
                      else if (id === "wallet") setPaymentMethod("wallet");
                      else setPaymentMethod("paypal");
                    }}
                    style={{
                      padding: "13px 6px",
                      borderRadius: 8,
                      border: 0,
                      background: activeTab === id ? "#fff" : "transparent",
                      color: enabled ? (activeTab === id ? "#1a52b8" : "#475569") : "var(--text-mute)",
                      fontFamily: "inherit",
                      fontSize: ".78rem",
                      fontWeight: 800,
                      cursor: enabled ? "pointer" : "not-allowed",
                      boxShadow: activeTab === id ? "0 2px 6px rgba(15,23,42,.08)" : "none",
                    }}
                  >
                    {label}
                  </button>
                );

                return (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: "grid", gridTemplateColumns: ENABLE_INTERNATIONAL_PAYMENTS ? "1fr 1fr 1fr" : "1fr 1fr", gap: 4, background: "#f1f5f9", padding: 4, borderRadius: 10 }}>
                      {tabBtn("local", "QRIS / Bank Transfer")}
                      {ENABLE_INTERNATIONAL_PAYMENTS && tabBtn("international", "International")}
                      {tabBtn("wallet", `Pay with Saldo${user && walletBalance !== null ? " · " + fmtIDR(walletBalance) : ""}`, !!walletReady)}
                    </div>

                    {activeTab === "local" && (() => {
                      return (
                        <div style={{ marginTop: 10 }}>
                          {/* Grouped radio list: E-Wallet/QRIS vs Virtual
                              Account. One group header per category keeps the
                              mental model clean (5 instant options above,
                              4 bank VAs below) so the user doesn't have to
                              scan all 9 rows to find their category. */}
                          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                            {/* Picker channels come from /api/gateway which
                                reflects Settings.active_payment_gateway. Rows
                                live in DOKU_CHANNELS / IPAYMU_CHANNELS on the
                                server so the webhook can still price a drifted
                                settlement, but the buyer never sees disabled
                                rows in this picker. */}
                            {(() => {
                              const qrisAndEwallet = pickerChannels.filter((c) => c.category === "qris" || c.category === "ewallet");
                              const hasEwallet = qrisAndEwallet.some((c) => c.category === "ewallet");
                              const hasQris = qrisAndEwallet.some((c) => c.category === "qris");
                              const ewalletLabel = hasEwallet && hasQris ? "QRIS & E-Wallet" : hasQris ? "QRIS" : "E-Wallet";
                              return ([
                                { key: "ewallet", label: ewalletLabel,       channels: qrisAndEwallet },
                                { key: "va",      label: "Virtual Account",  channels: pickerChannels.filter((c) => c.category === "va") },
                                { key: "retail",  label: "Convenience Store", channels: pickerChannels.filter((c) => c.category === "retail") },
                              ] as const).filter((g) => g.channels.length > 0);
                            })().map((group) => {
                              // When every VA option is ineligible (price below
                              // min-amount), show the list anyway in a disabled
                              // state with a min-amount hint above it, so the
                              // buyer immediately sees BCA/Mandiri/BRI/BNI exist
                              // and understands the gate, instead of seeing an
                              // empty "bank transfer not available" placeholder.
                              const allIneligible = group.channels.every((c) => !isEligibleDto(c, finalPrice));
                              const minAmount = group.channels[0]?.minAmount ?? 0;
                              return (
                                <div key={group.key}>
                                  <div style={{ fontSize: ".66rem", fontWeight: 800, letterSpacing: ".08em", color: "#64748b", textTransform: "uppercase", marginBottom: 8, marginLeft: 2 }}>
                                    {group.label}
                                  </div>
                                  {group.key === "va" && allIneligible && selected && (
                                    <div style={{ padding: "10px 12px", borderRadius: 8, background: "#fef3c7", border: "1px solid #fde68a", display: "flex", alignItems: "center", gap: 8, color: "#78350f", fontSize: ".74rem", fontWeight: 700, marginBottom: 8 }}>
                                      <span aria-hidden style={{ fontSize: ".95rem" }}>🏦</span>
                                      <span>Add Rp {(minAmount - finalPrice).toLocaleString("id-ID")} to unlock bank transfer (min Rp {(minAmount / 1000).toFixed(0)}k)</span>
                                    </div>
                                  )}
                                  <div
                                    style={
                                      group.key === "va"
                                        ? {
                                            display: "grid",
                                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                                            gap: 8,
                                          }
                                        : { display: "flex", flexDirection: "column", gap: 8 }
                                    }
                                  >
                                    {group.channels.map((c) => {
                                        const eligible = isEligibleDto(c, finalPrice);
                                        const active = dokuChannel === c.id && eligible;
                                        // "Most used" highlight tracks whichever
                                        // QRIS row the current gateway exposes
                                        // (DOKU uses "QRIS", iPaymu uses "IPAYMU_QRIS").
                                        const isMostUsed = c.id === "QRIS" || c.id === "IPAYMU_QRIS";
                                        return (
                                          <button
                                            key={c.id}
                                            type="button"
                                            disabled={!eligible}
                                            onClick={() => eligible && setDokuChannel(c.id)}
                                            title={!eligible ? `Min Rp ${c.minAmount!.toLocaleString("id-ID")}` : undefined}
                                            style={{
                                              padding: "10px 12px",
                                              borderRadius: 10,
                                              border: active ? "2px solid #1a52b8" : "1.5px solid #e2e8ff",
                                              background: active ? "#eff6ff" : eligible ? "#fff" : "#f1f5f9",
                                              opacity: eligible ? 1 : 0.5,
                                              cursor: eligible ? "pointer" : "not-allowed",
                                              display: "flex",
                                              alignItems: "center",
                                              gap: 12,
                                              fontFamily: "inherit",
                                            }}
                                          >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={c.icon} alt={c.label} style={{ width: 40, height: 24, objectFit: "contain", flexShrink: 0, filter: eligible ? "none" : "grayscale(100%)" }} />
                                            <span style={{ flex: 1, textAlign: "left", fontSize: ".86rem", fontWeight: 700, color: eligible ? "#1e293b" : "var(--text-mute)", textDecoration: eligible ? "none" : "line-through", display: "flex", alignItems: "center", gap: 7 }}>
                                              {c.label}
                                              {isMostUsed && eligible && (
                                                <span style={{ padding: "2px 7px", borderRadius: 999, background: "linear-gradient(135deg,#1452b4,#4a8dff)", color: "#fff", fontSize: ".58rem", fontWeight: 900, letterSpacing: ".05em", textTransform: "uppercase", whiteSpace: "nowrap" }}>Most used</span>
                                              )}
                                            </span>
                                            <span style={{ fontSize: ".78rem", fontWeight: 800, color: eligible ? "#1a52b8" : "var(--text-mute)", whiteSpace: "nowrap" }}>
                                              {!eligible
                                                ? `min Rp ${(c.minAmount! / 1000).toFixed(0)}k`
                                                : c.feeValue === 0
                                                ? ""
                                                : `+${c.feeType === "flat" ? `Rp ${c.feeValue.toLocaleString("id-ID")}` : `${(c.feeValue * 100).toFixed(1)}%`}`}
                                            </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          {/* Fee + total now live in the Order Summary below,
                              revealed by paymentPicked once an eligible
                              channel is clicked. One authoritative "Total"
                              on the page beats a second one here. */}
                        </div>
                      );
                    })()}

                    {ENABLE_INTERNATIONAL_PAYMENTS && activeTab === "international" && (() => {
                      // Brand logos from /public/payment/. Rendered at 40x24
                      // with object-fit: contain so landscape (wise) and
                      // square-vertical (paypal) layouts both look balanced.
                      const intlOptions: { id: "paypal" | "wise"; label: string; icon: string; fee: string }[] = [
                        { id: "paypal", label: "PayPal", icon: "/payment/paypal.png", fee: fmtUSD(paypal.total) },
                        { id: "wise",   label: "Wise / Bank Transfer", icon: "/payment/wise.png", fee: fmtIDR(finalPrice) },
                      ];
                      return (
                        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                          {intlOptions.map((o) => {
                            const active = paymentMethod === o.id;
                            return (
                              <button
                                key={o.id}
                                type="button"
                                onClick={() => setPaymentMethod(o.id)}
                                style={{
                                  padding: "10px 12px",
                                  borderRadius: 10,
                                  border: active ? "2px solid #1a52b8" : "1.5px solid #e2e8ff",
                                  background: active ? "#eff6ff" : "#fff",
                                  cursor: "pointer",
                                  fontFamily: "inherit",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 12,
                                }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={o.icon} alt={o.label} style={{ width: 40, height: 24, objectFit: "contain", flexShrink: 0 }} />
                                <span style={{ flex: 1, textAlign: "left", fontSize: ".86rem", fontWeight: 700, color: "#1e293b" }}>{o.label}</span>
                                <span style={{ fontSize: ".78rem", fontWeight: 800, color: "#1a52b8", whiteSpace: "nowrap" }}>{o.fee}</span>
                              </button>
                            );
                          })}
                          <div style={{ fontSize: ".7rem", color: "#92400e", fontWeight: 600, padding: "8px 10px", background: "#fef3c7", borderRadius: 8, lineHeight: 1.4 }}>
                            ⚠ Manual confirmation by admin after you transfer. International orders are non-refundable.
                          </div>
                          {paymentMethod === "paypal" && (
                            <div style={{ fontSize: ".7rem", color: "#475569", fontWeight: 500, padding: "6px 2px", lineHeight: 1.5 }}>
                              {fmtIDR(finalPrice)} ÷ {Number(settings.usd_rate || 15500).toLocaleString("id-ID")} = {fmtUSD(paypal.base)} base · fee 5% + $0.30 = {fmtUSD(paypal.fee)} · total <b>{fmtUSD(paypal.total)}</b>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {activeTab === "wallet" && walletReady && (
                      <div style={{ marginTop: 10, padding: "10px 12px", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 10, fontSize: ".78rem", color: "#064e3b", display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                        <Wallet size={16} color="#059669" />
                        <span>Pay with Skyra balance · remaining {fmtIDR((walletBalance ?? 0) - finalPrice)}</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Order Summary — shown only after an explicit payment pick.
                  Carries the fee for the picked channel and the single
                  authoritative Total. Before a pick, a light prompt row
                  takes its place so the card doesn't collapse. */}
              {paymentPicked ? (
                <div style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid #e2e8ff" }}>
                  <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 600, fontSize: "1rem", marginBottom: 14 }}>
                    <ClipboardList size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }} /> {t("detail.summary")}
                  </h3>
                  {[
                    [t("detail.game"), game.name.split(":")[0]],
                    [t("detail.package"), selected?.name || "—"],
                    ...(isManualProduct
                      ? ([
                          [t("detail.qty_label"), `${qty}×`],
                          [t("detail.subtotal"), fmtIDR(vipSaving > 0 ? subtotalNonVip : subtotalBase)],
                        ] as [string, string][])
                      : ([[t("detail.price"), selected ? fmtIDR(vipSaving > 0 ? subtotalNonVip : selectedPrice) : "Rp 0"]] as [string, string][])),
                    ...(vipSaving > 0
                      ? ([[`VIP discount (${vip?.voucherCode})`, `-${fmtIDR(vipSaving)}`]] as [string, string][])
                      : ([] as [string, string][])),
                    ...(addonFriendshipPrice > 0
                      ? ([["Gifter opens friendship", `+${fmtIDR(addonFriendshipPrice)}`]] as [string, string][])
                      : ([] as [string, string][])),
                    ...(voucherApplied
                      ? ([[`${t("detail.voucher_label")} (${voucherApplied.code})`, `-${fmtIDR(discountAmount)}`]] as [string, string][])
                      : ([] as [string, string][])),
                    ...(paymentMethod === "doku" && currentPickedChannel && currentChannelFee > 0
                      ? ([[`Biaya Admin Bank (${currentPickedChannel.label})`, `+${fmtIDR(currentChannelFee)}`]] as [string, string][])
                      : ([] as [string, string][])),
                  ].map(([k, v]) => {
                    const isDiscount = (voucherApplied && k.startsWith("Voucher")) || k.startsWith("VIP discount");
                    return (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", fontSize: ".86rem", fontWeight: 700, color: "var(--text-2)" }}>
                        <span>{k}</span>
                        <span style={{ color: isDiscount ? "var(--success)" : "var(--text)", fontWeight: 800 }}>{v}</span>
                      </div>
                    );
                  })}
                  <div
                    style={{
                      borderTop: "1px solid #e2e8ff",
                      marginTop: 8,
                      paddingTop: 14,
                      display: "flex",
                      justifyContent: "space-between",
                      fontWeight: 900,
                      fontSize: "1rem",
                      color: "var(--text-2)",
                    }}
                  >
                    <span>{t("detail.total")}</span>
                    <span style={{ color: "#1a52b8" }}>{fmtIDR(payableTotal)}</span>
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 16, padding: "12px 14px", borderRadius: 10, background: "#f8fafc", border: "1px dashed #c7d4f0", fontSize: ".78rem", color: "var(--text-mute)", fontWeight: 600, textAlign: "center" }}>
                  Pick a payment method above to see the total.
                </div>
              )}

              {/* Primary: pay button (DOKU Checkout or Wallet). Disabled
                  visually until a package AND payment method are picked, so
                  the solid blue button no longer looks clickable before the
                  form is complete. Hidden on mobile (<=768px) because the
                  sticky-pay-bar below carries the same action in thumb reach
                  — showing both is redundant. */}
              <button
                onClick={handlePayNow}
                disabled={paying || !paymentPicked}
                className="inline-pay-btn"
                title={!paymentPicked ? (selected ? "Pick a payment method first" : "Pick a package first") : undefined}
                style={{
                  marginTop: 16,
                  width: "100%",
                  padding: 14,
                  border: 0,
                  borderRadius: 12,
                  background: paying
                    ? "#e2e8ff"
                    : !paymentPicked
                      ? "#e2e8f0"
                      : "linear-gradient(135deg,var(--brand-primary-dark),var(--brand-primary),#4a8dff)",
                  color: (paying || !paymentPicked) ? "var(--text-dim)" : "#fff",
                  fontFamily: "'Fredoka'",
                  fontSize: ".98rem",
                  fontWeight: 600,
                  cursor: paying ? "wait" : !paymentPicked ? "not-allowed" : "pointer",
                  letterSpacing: ".3px",
                  boxShadow: (paying || !paymentPicked) ? "none" : "0 6px 24px rgba(34,114,220,.5)",
                  transition: ".2s",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  {paying ? <Clock size={16} /> : <CreditCard size={16} />}
                  {paying ? t("detail.processing") : t("detail.pay_now")}
                </span>
              </button>

              <div
                style={{
                  marginTop: 12,
                  padding: "10px 12px",
                  borderRadius: 8,
                  background: "rgba(123,195,255,.12)",
                  border: "1px solid #e2e8ff",
                  fontSize: ".72rem",
                  color: "var(--text-2)",
                  fontWeight: 600,
                  lineHeight: 1.45,
                }}
              >
                <Lightbulb size={12} style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }} /> {t("detail.pay_tip")}
              </div>
            </div>
        </div>
      </div>

      {game && <ReviewsSection gameSlug={game.slug} />}
      <SiteFooter />

      {/* Sticky mobile summary — keep "Bayar" within thumb reach no matter
          how far the customer has scrolled. Only renders on mobile (<=768px)
          via CSS media query; desktop keeps the inline summary panel. Same
          predicate as the full summary so it never appears before the form
          is complete. */}
      <div className="sticky-pay-bar">
        <div className="sticky-pay-info">
          {isVipEligibleGame && selected && (
            <span className="sticky-pay-vip">
              <Star size={10} fill="#78350f" /> VIP · Save {fmtIDR(vipSaving)}
            </span>
          )}
          <div className="sticky-pay-pack">{selected?.name ?? "No package selected"}</div>
          <div className="sticky-pay-total">
            {paymentPicked ? fmtIDR(payableTotal) : (selected ? "Pick method →" : "—")}
          </div>
        </div>
        <button
          onClick={handlePayNow}
          disabled={paying || !paymentPicked}
          className="sticky-pay-btn"
          aria-label="Pay now"
          title={!paymentPicked ? (selected ? "Pick a payment method first" : "Pick a package first") : undefined}
        >
          {paying ? <Clock size={16} /> : <CreditCard size={16} />}
          <span>Pay</span>
        </button>
      </div>

      <style jsx global>{`
        /* Package category pills — horizontal scroll with snap on mobile so
           10+ categories don't wrap into 5 rows of chrome. Wraps normally
           on desktop where the extra width exists. */
        .cat-pill-strip {
          flex-wrap: wrap;
        }
        .cat-pill-strip > button { flex-shrink: 0; }
        @media (max-width: 768px) {
          .cat-pill-strip {
            flex-wrap: nowrap;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            padding-bottom: 6px;
          }
          .cat-pill-strip::-webkit-scrollbar { display: none; }
          .cat-pill-strip > button { scroll-snap-align: start; }
        }

        .sticky-pay-bar {
          display: none;
        }
        @media (max-width: 768px) {
          .sticky-pay-bar {
            display: flex;
            position: fixed;
            left: 0; right: 0; bottom: 0;
            z-index: 30;
            background: #fff;
            border-top: 1px solid #e2e8ff;
            border-top-left-radius: 18px;
            border-top-right-radius: 18px;
            box-shadow: 0 -10px 40px rgba(15, 23, 42, 0.18);
            padding: 12px 14px calc(env(safe-area-inset-bottom) + 12px);
            gap: 12px;
            align-items: center;
            animation: stickyPaySlideUp 0.28s cubic-bezier(.2,.9,.3,1);
          }
          /* Enough room for both the sticky pay bar AND the chat FAB above
             it, so the footer "Instant Delivery / 24/7 Support" row never
             tucks under either. ~92px bar + ~56px FAB + ~16px gap. */
          body { padding-bottom: calc(env(safe-area-inset-bottom) + 170px) !important; }
          /* Hide the inline pay button on mobile — sticky-pay-bar carries
             the same CTA in thumb reach. */
          .inline-pay-btn { display: none !important; }
          /* Programmatic scrolls (click a package button, click Pay Now
             from error toast) stop below the sticky nav instead of putting
             the payment section behind it. */
          [data-payment-picker] { scroll-margin-top: 80px; }
        }
        @keyframes stickyPaySlideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .sticky-pay-info {
          flex: 1; min-width: 0;
          display: flex; flex-direction: column; gap: 1px;
        }
        .sticky-pay-vip {
          display: inline-flex; align-items: center; gap: 4px;
          background: linear-gradient(90deg, #fbbf24, var(--warn));
          color: #78350f;
          font-size: 11px; font-weight: 800; letter-spacing: .04em;
          padding: 2px 8px; border-radius: 6px;
          align-self: flex-start;
          margin-bottom: 2px;
        }
        .sticky-pay-pack {
          font-size: 12px; font-weight: 700; color: var(--text);
          line-height: 1.2;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .sticky-pay-total {
          font-size: 20px; font-weight: 900; color: var(--brand-primary);
          letter-spacing: -0.02em;
          font-variant-numeric: tabular-nums;
        }
        .sticky-pay-btn {
          display: flex; align-items: center; gap: 6px;
          padding: 13px 20px;
          background: linear-gradient(135deg, var(--surface-base), var(--brand-primary-dark), #1a52b8);
          color: #fff; border: 0; border-radius: 12px;
          font-family: inherit; font-weight: 800; font-size: 14px;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(26, 82, 184, 0.45);
          white-space: nowrap;
          transition: transform .12s ease;
        }
        .sticky-pay-btn:disabled {
          background: #cbd5e1; color: #64748b;
          cursor: not-allowed; box-shadow: none;
          opacity: .75;
        }
        .sticky-pay-btn:active:not(:disabled) { transform: scale(0.97); }

        /* Chat FAB (components/cs-button.tsx) is position:fixed bottom:20.
           Saat sticky-pay-bar visible, dua-duanya rebutan pojok kanan bawah
           dan FAB nutupin tombol Bayar. Geser FAB ke atas sticky bar hanya
           di mobile, hanya saat sticky bar benar-benar ter-render. Pakai
           :has() — supported Chrome 105+ / Safari 15.4+, fallback: FAB tetep
           di bawah (behavior lama). */
        @media (max-width: 768px) {
          body:has(.sticky-pay-bar) [data-cs-fab] {
            bottom: calc(env(safe-area-inset-bottom) + 108px) !important;
          }
          body:has(.sticky-pay-bar) [data-cs-popover] {
            bottom: calc(env(safe-area-inset-bottom) + 174px) !important;
          }
        }
      `}</style>
    </>
  );
}

function ReviewsSection({ gameSlug }: { gameSlug: string }) {
  const [data, setData] = useState<{ avg: number | null; count: number; reviews: ReviewData[] }>({ avg: null, count: 0, reviews: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`/api/reviews/game/${gameSlug}`).then((r) => r.json()).then((d) => {
      setData(d);
      setLoading(false);
    });
  }, [gameSlug]);
  if (loading || data.count === 0) return null;
  return (
    <div className="game-detail-wrap" style={{ marginTop: 20 }}>
      <div style={{
        background: "#fff", borderRadius: 18, padding: 22,
        border: "1px solid #e2e8ff", boxShadow: "0 10px 30px rgba(15,23,42,.18)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <h3 style={{ fontFamily: "'Fredoka'", fontWeight: 700, fontSize: "1.2rem", color: "var(--text)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Star size={18} fill="var(--warn)" color="var(--warn)" /> Customer Reviews
          </h3>
          {data.avg !== null && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "linear-gradient(135deg,#fef3c7,#fde68a)", padding: "8px 14px", borderRadius: 12 }}>
              <span style={{ fontSize: "1.3rem", fontWeight: 900, color: "#92400e" }}>{data.avg}</span>
              <StarRow value={data.avg} size={14} />
              <span style={{ fontSize: ".78rem", color: "#92400e", fontWeight: 700 }}>({data.count} review)</span>
            </div>
          )}
        </div>
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))" }}>
          {data.reviews.map((r, i) => <ReviewCard key={i} review={r} />)}
        </div>
      </div>
    </div>
  );
}
