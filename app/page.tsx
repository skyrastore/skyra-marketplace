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
import { groupGames, expandSearchResults, type GameGroup } from "@/lib/gameGroups";
import {
  Gamepad2, Smartphone, Ticket, Zap, Swords, Sparkles, Star, Flame, Target,
  Wallet, ShieldCheck, Clock, ArrowUpRight, Search as SearchIcon,
  Monitor, Gem, CreditCard, PlayCircle, Receipt, Inbox,
  type LucideIcon,
} from "lucide-react";

// Home-page voucher sub-sections, driven by games.tab_home from the DB.
// Icons + i18n keys live in code (React/i18n concern); the slug list is
// derived at render time by filtering groupedGames on tab_home so the
// GAMES WEB sheet is the single source of truth for what appears.
const HOME_SECTIONS: { tab_home: string; key: string; tKey: string; Icon: LucideIcon }[] = [
  { tab_home: "pc_games",         key: "pc_games",         tKey: "sec.pc_games",         Icon: Monitor },
  { tab_home: "ingame_voucher",   key: "ingame_voucher",   tKey: "sec.ingame_voucher",   Icon: Gem },
  { tab_home: "platform_voucher", key: "platform_voucher", tKey: "sec.platform_voucher", Icon: CreditCard },
  { tab_home: "app_voucher",      key: "app_voucher",      tKey: "sec.app_voucher",      Icon: PlayCircle },
];

const LOGO_URL = "https://lh3.googleusercontent.com/d/1HmBuyY8D5ccBUUAP-GsCuiTNxpxsaDsu";

// Category pills on the catalog. Each pill filters games by tab_home,
// the single source of truth now that sections are sheet-driven.
const CATEGORIES: { key: string; tKey: string; Icon: LucideIcon; tab_home?: string }[] = [
  { key: "all",        tKey: "cat.all",      Icon: Gamepad2 },
  { key: "mobile",     tKey: "cat.mobile",   Icon: Smartphone, tab_home: "mobile" },
  { key: "pc_games",   tKey: "cat.pc_games", Icon: Monitor,    tab_home: "pc_games" },
  { key: "service",    tKey: "cat.service",  Icon: Swords,     tab_home: "joki" },
  { key: "vouchers",   tKey: "cat.voucher",  Icon: Ticket,     tab_home: "ingame_voucher" },
  { key: "platform",   tKey: "cat.platform", Icon: CreditCard, tab_home: "platform_voucher" },
  { key: "apps",       tKey: "cat.apps",     Icon: PlayCircle, tab_home: "app_voucher" },
  { key: "ppob",       tKey: "cat.ppob",     Icon: Receipt,    tab_home: "ppob" },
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
    // width:100% because a bare <button> defaults to intrinsic content width
    // even with display:block, which shrank multi-variant cards to roughly
    // 3/4 the size of their anchor-based siblings in the same grid column.
    return (
      <button type="button" onClick={() => onPickVariant(group)} className="gg-card" style={{ textAlign: "left", border: 0, cursor: "pointer", font: "inherit", width: "100%", padding: 0 }}>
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
      {badge === "JOKI" && <span className="sp-hot-badge" style={{ background: "linear-gradient(135deg,#7e22ce,#be185d)" }}>SERVICE</span>}
      {multi && (
        <span className="sp-hot-badge" style={{ background: "linear-gradient(135deg,#4338ca,#6d28d9)" }}>
          {group.variants.length} METHODS
        </span>
      )}
      {variant && (
        <span
          className="sp-hot-badge"
          style={{
            background:
              variant === "Login"
                ? "linear-gradient(135deg,#c2410c,#b91c1c)"
                : variant === "Username"
                ? "linear-gradient(135deg,#047857,#065f46)"
                : variant === "Id"
                ? "linear-gradient(135deg,#1d4ed8,#1e40af)"
                : variant === "Gift"
                ? "linear-gradient(135deg,#be185d,#7e22ce)"
                : "linear-gradient(135deg,#475569,var(--text-2))",
          }}
        >
          Via {variant === "Id" ? "ID" : variant}
        </span>
      )}
      <img
        src={display.image_url || `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 400'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%231a52b8'/><stop offset='1' stop-color='%234a8dff'/></linearGradient></defs><rect width='300' height='400' fill='url(%23g)'/><text x='150' y='210' font-family='system-ui,sans-serif' font-size='18' font-weight='700' text-anchor='middle' fill='white'>${encodeURIComponent(display.name.slice(0, 20))}</text></svg>`}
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
  // Splash shows only on first home visit of a session. SSR starts with it
  // hidden (no flash on refresh after the first visit) and the effect flips
  // it on if this is genuinely the first render this session.
  const [splashShown, setSplashShown] = useState(false);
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
  const { t } = useI18n();
  const [promos, setPromos] = useState<Promo[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  // Show the splash once per session. Returning visitors inside the same
  // tab skip it entirely (no flash, no delay). First-timers get a 3s
  // brand moment (CSS animation handles the 300ms fade-out starting at
  // 2700ms; React unmounts at 3000ms).
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("skyra_visited")) return;
    sessionStorage.setItem("skyra_visited", "1");
    setSplashShown(true);
    const timer = setTimeout(() => setSplashShown(false), 3000);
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

  // Category filter runs on the grouped list (keeps groups intact for drill-
  // down via the picker modal).
  const q = search.trim().toLowerCase();
  const catMeta = CATEGORIES.find((c) => c.key === cat);
  const categoryFiltered = groupedGames.filter((group) => {
    if (cat !== "all" && catMeta?.tab_home) {
      // tab_home filter: group passes if ANY variant lands in this bucket.
      // Variant-based (not display-based) so a grouped game shows under
      // every bucket its variants belong to — same behaviour as before
      // the slug-list refactor.
      if (!group.variants.some((v) => v.tab_home === catMeta.tab_home)) return false;
    }
    return true;
  });
  // Search uses expandSearchResults so variant-specific queries (e.g. "roblox
  // username") split the group and surface the exact variant row, instead of
  // forcing the user through the picker when the intent is already specific.
  const filteredGroups = q
    ? expandSearchResults(categoryFiltered, q)
    : categoryFiltered;

  return (
    <>
      {/* ═══════════ SPLASH SCREEN — first visit only, 3s total ═══════ */}
      {splashShown && (
        <div className="splash">
          <div className="splash-logo-stack">
            <span className="splash-ping" aria-hidden />
            <div className="splash-logo-inner">
              <img src={LOGO_URL} alt="Skyra Store" />
            </div>
          </div>
          <div className="splash-text">
            <div className="splash-title">SKYRA</div>
            <div className="splash-sub">Game Top-Up Marketplace</div>
          </div>
          <div className="splash-dots" aria-hidden>
            <span /><span /><span />
          </div>
        </div>
      )}

      <canvas id="stars" aria-hidden="true"></canvas>

      {/* Unified nav for every route — logo + ID/EN + MASUK + burger-only sidebar */}
      <SiteNav />

      <main id="main-content">
      {/* Visually-hidden h1 for SEO + accessibility. The hero carousel
          carries the brand mark but no heading-level anchor, so search
          engines and screen readers get a semantic title here instead. */}
      <h1 style={{ position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap", border: 0 }}>
        Skyra Store — Cheapest & Most Trusted Game Top-Up Marketplace
      </h1>
      {/* Search input lives in the nav bar now (see site-nav.tsx). Typing
          there writes ?q= to the URL and the home page's search state is
          seeded from that param via useEffect above, so filtering still
          works end-to-end without a second visible input on the page. */}

      {/* ═══════════ HERO CAROUSEL ═══════════ */}
      <div className="hero-wrap">
        <div className="hero-slider">
          <div className="slides" style={{ transform: `translateX(-${slide * 100}%)` }}>
            {promos.length > 0 ? (
              promos.map((p, i) => {
                // When a promo ships an image, show ONLY the image. Promo
                // artwork usually already has its own typography baked in,
                // so overlaying SKYRA STORE / title / subtitle on top reads
                // as clutter. Hover applies a dark gradient (see
                // .slide-bg::after in globals.css) for a touch of mood.
                // The text-only path stays for promos published without an
                // image — those still need a readable brand + title.
                const slideInner = p.image_url ? (
                  <div className="slide-bg">
                    <img src={p.image_url} alt={p.title || ""} />
                  </div>
                ) : (
                  <>
                    <div className="slide-content">
                      <div className="slide-brand">SKYRA STORE</div>
                      <div className="slide-title" style={{ whiteSpace: "pre-line" }}>
                        {p.title}
                      </div>
                      {p.subtitle && <div className="slide-sub">{p.subtitle}</div>}
                    </div>
                    <div className="slide-art"><Sparkles size={110} /></div>
                  </>
                );
                const bg = p.background_gradient || "linear-gradient(135deg,#1a52b8,var(--brand-primary),#4a8dff)";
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
                  <div className="slide-sub">Cheap · Fast · Secure. QRIS & Bank Transfer — processed in 5–30 minutes.</div>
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
            <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <SearchIcon size={22} strokeWidth={2.2} /> Search results: &quot;{search}&quot;
            </h2>
          </div>
          {filteredGroups.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "rgba(255,255,255,.7)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <Inbox size={28} strokeWidth={1.8} />
              No games match &quot;{search}&quot;. Try another keyword.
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
            groupedGames.filter((gr) => gr.display.tab_home === "joki").length > 0 && (
              <div className="section">
                <div className="sec-head">
                  <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Target size={22} /> {t("sec.joki_skyra")}
                  </h2>
                </div>
                <div className="special-grid">
                  {groupedGames
                    .filter((gr) => gr.display.tab_home === "joki")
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
                  items={groupedGames.filter((gr) => gr.display.tab_home === "mobile" && !gr.variants.some((v) => v.is_special_offer))}
                  keyFn={(gr) => gr.display.id}
                  renderItem={(gr) => <GameCard g={gr} onPickVariant={setPickerGroup} />}
                />
              </div>

              {/* Voucher sub-sections (sheet-driven by games.tab_home) */}
              {HOME_SECTIONS.map((section) => {
                const sectionGames = groupedGames.filter((gr) => gr.display.tab_home === section.tab_home);
                if (!sectionGames.length) return null;
                return (
                  <div key={section.key} className="section">
                    <div className="sec-head">
                      <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <section.Icon size={22} /> {t(section.tKey)}
                      </h2>
                    </div>
                    <PaginatedGrid
                      items={sectionGames}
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
              </div>
              {filteredGroups.length === 0 ? (
                <div style={{ textAlign: "center", padding: 40, color: "rgba(255,255,255,.7)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  <Inbox size={28} strokeWidth={1.8} />
                  No games in this category yet.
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
