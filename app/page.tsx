"use client";
import { useState, useEffect, useRef, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase, fmtIDR, type Game, type Promo } from "@/lib/supabase";
import { useI18n } from "@/components/i18n-provider";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { PaginatedGrid } from "@/components/paginated-grid";
import { VariantPicker } from "@/components/variant-picker";
import { groupGames, type GameGroup } from "@/lib/gameGroups";
import {
  Gamepad2, Smartphone, Ticket, Zap, Swords, Sparkles, Star, Flame, Target,
  Wallet, ShieldCheck, Clock, ArrowUpRight, Search as SearchIcon,
  Monitor, Gem, CreditCard, PlayCircle,
  type LucideIcon,
} from "lucide-react";

// Sub-grup di dalam kategori "voucher" (homepage split 4 section)
const VOUCHER_GROUPS: { key: string; tKey: string; Icon: LucideIcon; slugs: string[] }[] = [
  {
    key: "pc_games",
    tKey: "sec.pc_games",
    Icon: Monitor,
    slugs: [
      "voucher-diablo-iv",
      "voucher-delta-force-delta-coin-redeem-code",
      "voucher-resident-evil-requiem-cd-keys",
    ],
  },
  {
    key: "ingame_voucher",
    tKey: "sec.ingame_voucher",
    Icon: Gem,
    slugs: [
      "voucher-blizzard-gift-card",
      "voucher-cherry-credits",
      "voucher-fola-play",
      "voucher-garena-shell",
      "voucher-point-blank-cash-voucher",
      "voucher-roblox",
      "voucher-voucher-free-fire-global",
      "voucher-voucher-megaxus",
      "voucher-voucher-pubg-mobile",
      "voucher-voucher-valorant",
      "voucher-wave-game",
    ],
  },
  {
    key: "platform_voucher",
    tKey: "sec.platform_voucher",
    Icon: CreditCard,
    slugs: [
      "voucher-psn-money-voucher-id",
      "voucher-steam-wallet",
      "voucher-voucher-google-play",
      "voucher-voucher-razer-gold",
    ],
  },
  {
    key: "app_voucher",
    tKey: "sec.app_voucher",
    Icon: PlayCircle,
    slugs: [
      "voucher-bstation",
      "voucher-dramabox-voucher",
      "voucher-terabox-gift-card",
      "voucher-tiktok-koin-gift-card",
      "voucher-tinder-voucher",
      "voucher-turbo-vpn",
      "voucher-vidio",
      "voucher-voucher-wetv-vip",
    ],
  },
];

const LOGO_URL = "https://lh3.googleusercontent.com/d/1HmBuyY8D5ccBUUAP-GsCuiTNxpxsaDsu";

// Category pills on the catalog. Two filter modes:
//  - category: filter by games.category column (mobile / joki)
//  - slugs:    filter by an explicit slug list (voucher sub-groups —
//              PC / In-Game / Platform / Apps don't have their own DB
//              category, they're bucket-defined above in VOUCHER_GROUPS).
const CATEGORIES: { key: string; tKey: string; Icon: LucideIcon; category?: string; slugs?: string[] }[] = [
  { key: "all",        tKey: "cat.all",      Icon: Gamepad2 },
  { key: "mobile",     tKey: "cat.mobile",   Icon: Smartphone, category: "mobile" },
  { key: "pc_games",   tKey: "cat.pc_games", Icon: Monitor,    slugs: VOUCHER_GROUPS[0].slugs },
  { key: "service",    tKey: "cat.service",  Icon: Swords,     category: "joki" },
  { key: "vouchers",   tKey: "cat.voucher",  Icon: Ticket,     slugs: VOUCHER_GROUPS[1].slugs },
  { key: "platform",   tKey: "cat.platform", Icon: CreditCard, slugs: VOUCHER_GROUPS[2].slugs },
  { key: "apps",       tKey: "cat.apps",     Icon: PlayCircle, slugs: VOUCHER_GROUPS[3].slugs },
];

// Helper: card component (handles external_url redirect)
// Accepts either a bare Game (callers that still pass variants directly) or a
// GameGroup so a multi-variant group opens the picker modal instead of
// routing straight through to one variant's page.
function GameCard({ g, onPickVariant }: { g: Game | GameGroup; onPickVariant?: (group: GameGroup) => void }) {
  const { t } = useI18n();
  const isGroup = (g as GameGroup).variants !== undefined;
  const group: GameGroup = isGroup ? (g as GameGroup) : { display: g as Game, variants: [g as Game], groupSlug: (g as Game).group_slug };
  const display = group.display;
  const multi = group.variants.length > 1;

  const content = (
    <>
      <div
        className={display.image_url ? "gg-ic" : "gg-ic gg-ic-fallback"}
        style={display.image_url ? { backgroundImage: `url(${display.image_url})` } : {}}
      >
        {!display.image_url && <span>{display.icon_emoji}</span>}
        {display.is_featured && <span className="gg-badge hot">HOT</span>}
        {multi && <span className="gg-badge variants">{group.variants.length} METHODS</span>}
      </div>
      <div className="gg-info">
        <div className="gg-name">{display.name}</div>
        <div className="gg-pub">{display.publisher || "—"}</div>
      </div>
    </>
  );
  if (multi && onPickVariant) {
    return (
      <button type="button" onClick={() => onPickVariant(group)} className="gg-card" style={{ textAlign: "left", border: 0, cursor: "pointer", font: "inherit" }}>
        {content}
      </button>
    );
  }
  if (display.external_url) {
    return (
      <a href={display.external_url} target="_blank" rel="noopener noreferrer" className="gg-card">
        {content}
      </a>
    );
  }
  return (
    <Link href={`/game/${display.slug}`} className="gg-card">
      {content}
    </Link>
  );
}

// Helper: portrait special/joki card. Accepts a Game or GameGroup. When a
// multi-variant group is passed and onPickVariant is provided, the card
// opens the picker modal instead of deep-linking to a single variant.
function SpecialCard({ g, badge, onPickVariant }: { g: Game | GameGroup; badge?: "SPECIAL" | "JOKI"; onPickVariant?: (group: GameGroup) => void }) {
  const { t } = useI18n();
  const isGroup = (g as GameGroup).variants !== undefined;
  const group: GameGroup = isGroup ? (g as GameGroup) : { display: g as Game, variants: [g as Game], groupSlug: (g as Game).group_slug };
  const display = group.display;
  const multi = group.variants.length > 1;

  // Single-variant deep-link: preserve the old method badge (Via Login / Gift
  // etc). For grouped cards we show a "N METHODS" count instead — the picker
  // modal makes the detail obvious.
  const m = !multi ? display.slug.match(/-via-(\w+)$|-(login|username)$/i) : null;
  const rawVariant = (m?.[1] || m?.[2] || "").toLowerCase();
  const variant = rawVariant ? rawVariant.charAt(0).toUpperCase() + rawVariant.slice(1) : "";

  const content = (
    <>
      {display.external_url && <span className="sp-ext-badge">EXTERNAL</span>}
      {badge === "SPECIAL" && !variant && !multi && <span className="sp-hot-badge">FLASHSALE</span>}
      {badge === "JOKI" && <span className="sp-hot-badge" style={{ background: "linear-gradient(135deg,#a855f7,#ec4899)" }}>JOKI</span>}
      {multi && (
        <span className="sp-hot-badge" style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
          {group.variants.length} METHODS
        </span>
      )}
      {variant && (
        <span
          className="sp-hot-badge"
          style={{
            background:
              variant === "Login"
                ? "linear-gradient(135deg,#f97316,#ef4444)"
                : variant === "Username"
                ? "linear-gradient(135deg,#10b981,#059669)"
                : variant === "Id"
                ? "linear-gradient(135deg,#3b82f6,#1d4ed8)"
                : variant === "Gift"
                ? "linear-gradient(135deg,#ec4899,#a855f7)"
                : "linear-gradient(135deg,#64748b,#475569)",
          }}
        >
          Via {variant === "Id" ? "ID" : variant}
        </span>
      )}
      <img
        src={display.image_url || "https://via.placeholder.com/300x400/1a52b8/ffffff?text=" + encodeURIComponent(display.name)}
        alt={display.name}
        className="sp-img"
        loading="lazy"
      />
      <div className="sp-info">
        <div>
          <div className="sp-name">{display.name}</div>
        </div>
        <div className="sp-btn">
          {multi
            ? "CHOOSE METHOD"
            : display.external_url || display.category === "joki"
            ? t("card.order_now")
            : t("card.topup_now")}
        </div>
      </div>
    </>
  );
  if (multi && onPickVariant) {
    return (
      <button type="button" onClick={() => onPickVariant(group)} className="sp-card" style={{ textAlign: "left", border: 0, cursor: "pointer", font: "inherit", width: "100%", padding: 0 }}>
        {content}
      </button>
    );
  }
  if (display.external_url) {
    return (
      <a href={display.external_url} target="_blank" rel="noopener noreferrer" className="sp-card">
        {content}
      </a>
    );
  }
  return (
    <Link href={`/game/${display.slug}`} className="sp-card">
      {content}
    </Link>
  );
}

// Wrap the Home client component in a Suspense boundary — Next 15 refuses
// to statically prerender a page whose tree calls useSearchParams, so the
// boundary tells it to bail out cleanly to CSR for that subtree.
export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <Home />
    </Suspense>
  );
}

function Home() {
  const [splashHide, setSplashHide] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [slide, setSlide] = useState(0);
  const [cat, setCat] = useState<string>("all");
  // Seed search from the ?q= query param so the nav bar's compact search
  // forwards here cleanly. useSearchParams rerenders whenever the URL
  // updates, keeping both inputs in sync.
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const [search, setSearch] = useState<string>(initialQ);
  useEffect(() => {
    const q = searchParams.get("q") || "";
    setSearch(q);
  }, [searchParams]);
  const [searchFocus, setSearchFocus] = useState(false);
  const { t } = useI18n();
  const [promos, setPromos] = useState<Promo[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  // Hide splash after animation + track returning visitor
  useEffect(() => {
    if (typeof window !== "undefined") {
      const visited = sessionStorage.getItem("skyra_visited");
      if (visited) setIsReturning(true);
      sessionStorage.setItem("skyra_visited", "1");
    }
    const timer = setTimeout(() => setSplashHide(true), 3200);
    return () => clearTimeout(timer);
  }, []);

  // Fetch promos + games
  useEffect(() => {
    async function load() {
      const [{ data: p }, { data: g }] = await Promise.all([
        supabase.from("promos").select("*").eq("is_active", true).order("sort_order"),
        supabase.from("games").select("*").eq("is_active", true).order("name"),
      ]);
      setPromos((p || []) as Promo[]);
      setGames((g || []) as Game[]);
      setLoading(false);
    }
    load();
  }, []);

  // Auto-slide carousel (every 6s if there are promos)
  useEffect(() => {
    if (promos.length < 2) return;
    const id = setInterval(() => setSlide((s) => (s + 1) % promos.length), 6000);
    return () => clearInterval(id);
  }, [promos.length]);

  // Stars effect
  useEffect(() => {
    const c = document.getElementById("stars") as HTMLCanvasElement | null;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    let stars: { x: number; y: number; r: number; ph: number; sp: number }[] = [];
    function resize() {
      c!.width = window.innerWidth;
      c!.height = window.innerHeight;
      make();
    }
    function make() {
      stars = [];
      const n = Math.min(Math.max(Math.floor((c!.width * c!.height) / 9000), 50), 120);
      for (let i = 0; i < n; i++)
        stars.push({
          x: Math.random() * c!.width,
          y: Math.random() * c!.height * 0.55,
          r: Math.random() * 1.3 + 0.3,
          ph: Math.random() * Math.PI * 2,
          sp: Math.random() * 0.01 + 0.004,
        });
    }
    function draw(t: number) {
      ctx.clearRect(0, 0, c!.width, c!.height);
      for (const s of stars) {
        const a = 0.2 + 0.7 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.sp * 60 + s.ph));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.283);
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(draw);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const slideCount = promos.length || 1; // 1 fallback for default slide
  const changeSlide = (dir: number) => setSlide((s) => (s + dir + slideCount) % slideCount);

  // Pre-compute variant groupings once per games[] change — every catalog
  // section below iterates over groups, not raw games.
  const groupedGames = useMemo(() => groupGames(games), [games]);
  const [pickerGroup, setPickerGroup] = useState<GameGroup | null>(null);

  // Search/category filter runs on the grouped list. A hit on ANY variant's
  // name/publisher/slug surfaces the group card; the modal then lets the user
  // drill into the specific method they wanted.
  const q = search.trim().toLowerCase();
  const catMeta = CATEGORIES.find((c) => c.key === cat);
  const filteredGroups = groupedGames.filter((group) => {
    if (cat !== "all" && catMeta) {
      if (catMeta.slugs) {
        // Slug-based pill (voucher sub-groups): group passes if ANY variant
        // slug is in the bucket. Variant grouping is so flat here (single
        // standalone games) that this is effectively a direct slug check.
        if (!group.variants.some((v) => catMeta.slugs!.includes(v.slug))) return false;
      } else if (catMeta.category) {
        if (group.display.category !== catMeta.category) return false;
      }
    }
    if (!q) return true;
    return group.variants.some(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        (g.publisher || "").toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* ═══════════ SPLASH SCREEN ═══════════ */}
      {!splashHide && (
        <div className="splash">
          <div className="splash-grid" aria-hidden />
          <div className="splash-logo">
            <div className="splash-logo-inner">
              <img src={LOGO_URL} alt="Skyra Store" />
            </div>
          </div>
          <div className="splash-title">{t("splash.title")}</div>
          <div className="splash-sub">
            {isReturning ? t("splash.returning") : t("splash.new")}
          </div>
        </div>
      )}

      <canvas id="stars" aria-hidden="true"></canvas>

      {/* Unified nav for every route — logo + ID/EN + MASUK + burger-only sidebar */}
      <SiteNav />

      <main id="main-content">
      {/* ═══════════ SEARCH BAR (full-width below nav) ═══════════ */}
      <div className="search-bar-wrap">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            placeholder={t("search.placeholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setSearchFocus(true)}
            onBlur={() => setTimeout(() => setSearchFocus(false), 200)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSearch("");
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label={t("a11y.clear")}
              className="search-clear"
            >
              ×
            </button>
          )}
          {search && searchFocus && filteredGroups.length > 0 && (
            <div className="search-dropdown" onMouseDown={(e) => e.preventDefault()}>
              {filteredGroups.slice(0, 8).map((gr) => {
                const d = gr.display;
                const multi = gr.variants.length > 1;
                const inner = (
                  <>
                    <div
                      className="sd-thumb"
                      style={d.image_url ? { backgroundImage: `url(${d.image_url})` } : {}}
                    >
                      {!d.image_url && <span style={{ fontSize: "1.5rem" }}>{d.icon_emoji}</span>}
                    </div>
                    <div className="sd-info">
                      <div className="sd-name">{d.name}</div>
                      <div className="sd-tag">
                        {multi ? `${gr.variants.length} methods` : d.external_url ? t("card.external") : t("card.instant")}
                      </div>
                    </div>
                  </>
                );
                if (multi) {
                  return (
                    <button
                      key={d.id}
                      type="button"
                      className="sd-row"
                      style={{ background: "transparent", border: 0, textAlign: "left", width: "100%", font: "inherit", cursor: "pointer" }}
                      onClick={() => { setSearch(""); setPickerGroup(gr); }}
                    >
                      {inner}
                    </button>
                  );
                }
                return d.external_url ? (
                  <a
                    key={d.id}
                    href={d.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sd-row"
                    onClick={() => setSearch("")}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    key={d.id}
                    href={`/game/${d.slug}`}
                    className="sd-row"
                    onClick={() => setSearch("")}
                  >
                    {inner}
                  </Link>
                );
              })}
              {filteredGroups.length > 8 && (
                <div className="sd-more">+{filteredGroups.length - 8} {t("search.more")} ↓</div>
              )}
            </div>
          )}
          {search && searchFocus && filteredGroups.length === 0 && (
            <div className="search-dropdown" onMouseDown={(e) => e.preventDefault()}>
              <div className="sd-empty">📭 No results for &quot;{search}&quot;</div>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════ HERO CAROUSEL ═══════════ */}
      <div className="hero-wrap">
        <div className="hero-slider">
          <div className="slides" style={{ transform: `translateX(-${slide * 100}%)` }}>
            {promos.length > 0 ? (
              promos.map((p, i) => {
                const slideInner = (
                  <>
                    {p.image_url && (
                      <div className="slide-bg">
                        <img src={p.image_url} alt={p.title} />
                      </div>
                    )}
                    {/* Text overlay: always visible when NO image, hover-only when image exists */}
                    <div className="slide-content">
                      <div className="slide-brand">SKYRA STORE</div>
                      <div className="slide-title" style={{ whiteSpace: "pre-line" }}>
                        {p.title}
                      </div>
                      {p.subtitle && <div className="slide-sub">{p.subtitle}</div>}
                    </div>
                    {!p.image_url && <div className="slide-art"><Sparkles size={110} /></div>}
                  </>
                );
                const bg = p.background_gradient || "linear-gradient(135deg,#1a52b8,#2272dc,#4a8dff)";
                return p.cta_url ? (
                  <Link key={i} href={p.cta_url} className="slide slide-link" style={{ background: bg }}>
                    {slideInner}
                  </Link>
                ) : (
                  <div key={i} className="slide" style={{ background: bg }}>
                    {slideInner}
                  </div>
                );
              })
            ) : (
              <div className="slide slide-default">
                <div className="slide-content">
                  <div className="slide-brand">SKYRA STORE</div>
                  <div className="slide-title">{t("slide.default_title")}</div>
                  <div className="slide-sub">Cheap · Fast · Secure. QRIS, PayPal, Wise — instant processing.</div>
                </div>
                <div className="slide-art"><Gamepad2 size={110} /></div>
              </div>
            )}
          </div>
          {promos.length > 1 && (
            <>
              <button className="slider-nav prev" onClick={() => changeSlide(-1)} aria-label={t("a11y.prev_slide")}>
                ‹
              </button>
              <button className="slider-nav next" onClick={() => changeSlide(1)} aria-label={t("a11y.next_slide")}>
                ›
              </button>
              <div className="slider-dots">
                {promos.map((_, i) => (
                  <button
                    key={i}
                    className={`dot ${slide === i ? "on" : ""}`}
                    onClick={() => setSlide(i)}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ═══════════ CATEGORY TABS ═══════════ */}
      <div className="cats-wrap">
        <div className="cats">
          {CATEGORIES.map((c) => (
            <button key={c.key} className={`cat ${cat === c.key ? "on" : ""}`} onClick={() => setCat(c.key)}>
              <c.Icon size={16} strokeWidth={2.2} /> {t(c.tKey)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="section" style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,.7)" }}>
          <Clock size={18} style={{ display: "inline", verticalAlign: "-3px", marginRight: 6 }} /> Loading catalog...
        </div>
      ) : search ? (
        /* ─── SEARCH MODE: flat grid of filtered results ─── */
        <div className="section">
          <div className="sec-head">
            <h2>
              <span className="ic">🔍</span> Search results: &quot;{search}&quot;
            </h2>
            <div className="meta">{filteredGroups.length} {t("sec.game_count")}</div>
          </div>
          {filteredGroups.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "rgba(255,255,255,.7)" }}>
              📭 No games match &quot;{search}&quot;. Try another keyword.
            </div>
          ) : (
            <PaginatedGrid
              items={filteredGroups}
              keyFn={(gr) => gr.display.id}
              renderItem={(gr) => <GameCard g={gr} onPickVariant={setPickerGroup} />}
            />
          )}
        </div>
      ) : (
        <>
          {/* ═══════════ SPECIAL OFFER (always show when 'all' or 'mobile') ═══════════ */}
          {(cat === "all" || cat === "mobile") &&
            groupedGames.filter((gr) => gr.variants.some((v) => v.is_special_offer)).length > 0 && (
              <div className="section">
                <div className="sec-head">
                  <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Star size={22} fill="currentColor" /> {t("sec.special_offer")}
                  </h2>
                </div>
                <div className="special-grid">
                  {groupedGames
                    .filter((gr) => gr.variants.some((v) => v.is_special_offer))
                    .map((gr) => (
                      <SpecialCard key={gr.display.id} g={gr} badge="SPECIAL" onPickVariant={setPickerGroup} />
                    ))}
                </div>
              </div>
            )}

          {/* ═══════════ SERVICE SECTION (show when 'all' or 'service') ═══════════ */}
          {(cat === "all" || cat === "service") &&
            groupedGames.filter((gr) => gr.display.category === "joki").length > 0 && (
              <div className="section">
                <div className="sec-head">
                  <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Target size={22} /> {t("sec.joki_skyra")}
                  </h2>
                </div>
                <div className="special-grid">
                  {groupedGames
                    .filter((gr) => gr.display.category === "joki")
                    .map((gr) => (
                      <SpecialCard key={gr.display.id} g={gr} badge="JOKI" onPickVariant={setPickerGroup} />
                    ))}
                </div>
              </div>
            )}

          {/* ═══════════ ALL GAMES (split by Mobile vs Voucher when 'all') ═══════════ */}
          {cat === "all" ? (
            <>
              {/* Mobile section */}
              <div className="section">
                <div className="sec-head">
                  <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Smartphone size={22} /> {t("sec.all_mobile")}
                  </h2>
                </div>
                <PaginatedGrid
                  items={groupedGames.filter((gr) => gr.display.category === "mobile" && !gr.variants.some((v) => v.is_special_offer))}
                  keyFn={(gr) => gr.display.id}
                  renderItem={(gr) => <GameCard g={gr} onPickVariant={setPickerGroup} />}
                />
              </div>

              {/* Voucher sub-sections (split 4: PC Games / In-Game / Platform / App) */}
              {VOUCHER_GROUPS.map((group) => {
                const groupGames = groupedGames.filter((gr) => group.slugs.includes(gr.display.slug));
                if (!groupGames.length) return null;
                return (
                  <div key={group.key} className="section">
                    <div className="sec-head">
                      <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <group.Icon size={22} /> {t(group.tKey)}
                      </h2>
                    </div>
                    <PaginatedGrid
                      items={groupGames}
                      keyFn={(gr) => gr.display.id}
                      renderItem={(gr) => <GameCard g={gr} onPickVariant={setPickerGroup} />}
                    />
                  </div>
                );
              })}
            </>
          ) : cat !== "service" ? (
            /* Specific category (mobile / pc_games / vouchers / platform / apps) - flat grid */
            <div className="section">
              <div className="sec-head">
                <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {(() => {
                    const C = CATEGORIES.find((c) => c.key === cat)?.Icon;
                    return C ? <C size={22} strokeWidth={2.2} /> : null;
                  })()}
                  {t(CATEGORIES.find((c) => c.key === cat)?.tKey || "cat.all")}
                </h2>
                <div className="meta">{filteredGroups.length} {t("sec.game_count")}</div>
              </div>
              {filteredGroups.length === 0 ? (
                <div style={{ textAlign: "center", padding: 40, color: "rgba(255,255,255,.7)" }}>
                  📭 No games in this category yet.
                </div>
              ) : (
                <PaginatedGrid
                  items={filteredGroups}
                  keyFn={(gr) => gr.display.id}
                  renderItem={(gr) => <GameCard g={gr} onPickVariant={setPickerGroup} />}
                />
              )}
            </div>
          ) : null}
        </>
      )}

      </main>

      <SiteFooter />

      <VariantPicker group={pickerGroup} onClose={() => setPickerGroup(null)} />
    </>
  );
}
