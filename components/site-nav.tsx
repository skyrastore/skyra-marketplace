"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Menu, X, LogOut, User as UserIcon, Search as SearchIcon } from "lucide-react";
import { useI18n } from "./i18n-provider";
import { useAuth } from "./auth-provider";
import { supabase, type Game } from "@/lib/supabase";
import { groupGames, type GameGroup } from "@/lib/gameGroups";

const LOGO_URL = "https://lh3.googleusercontent.com/d/1HmBuyY8D5ccBUUAP-GsCuiTNxpxsaDsu";

// Module-scope cache so the catalog only loads once per browser session —
// every page that mounts SiteNav reuses the same games list for dropdown.
let cachedGames: Game[] | null = null;

export function SiteNav() {
  const { t } = useI18n();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [navSearch, setNavSearch] = useState(() => searchParams.get("q") || "");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [games, setGames] = useState<Game[] | null>(cachedGames);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isAuthed = !!user;

  // Reflect URL ?q= back into the nav input so the typed query survives
  // route changes and refreshes.
  useEffect(() => {
    setNavSearch(searchParams.get("q") || "");
  }, [searchParams]);

  // Lazy-load catalog on first focus/typing. Single fetch per browser session,
  // kept in the module-scope `cachedGames` so nav remount (SPA route change)
  // doesn't re-fetch.
  const ensureGames = async () => {
    if (cachedGames) {
      setGames(cachedGames);
      return;
    }
    const { data } = await supabase
      .from("games")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (data) {
      cachedGames = data as Game[];
      setGames(cachedGames);
    }
  };

  // Group so multi-variant games appear as a single row (user doesn't want
  // 8 MLBB regions flooding the dropdown).
  const groups: GameGroup[] = useMemo(() => (games ? groupGames(games) : []), [games]);

  const filtered: GameGroup[] = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    if (!q) return [];
    return groups
      .filter((g) => {
        const d = g.display;
        return (
          d.name.toLowerCase().includes(q) ||
          (d.publisher || "").toLowerCase().includes(q) ||
          d.slug.toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [navSearch, groups]);

  // Submit nav search: write ?q= to the home URL so the home page's grid
  // filters by the same query. On non-home routes, navigate to home.
  const submitSearch = (value: string) => {
    const q = value.trim();
    if (!q) return;
    const target = `/?q=${encodeURIComponent(q)}`;
    if (pathname === "/") router.replace(target);
    else router.push(target);
    setMobileSearchOpen(false);
    setDropdownOpen(false);
  };

  // Deferred close on blur: lets a click inside the dropdown register before
  // the dropdown vanishes. Reopened immediately if focus returns.
  const handleBlur = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setDropdownOpen(false), 160);
  };
  const handleFocus = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    ensureGames();
    setDropdownOpen(true);
  };

  const items: { href: string; label: string }[] = [
    { href: "/", label: t("nav.home") },
    { href: "/lacak", label: t("nav.track") },
    ...(isAuthed
      ? [
          { href: "/riwayat", label: "Order History" },
          { href: "/kupon", label: t("nav.vouchers") },
          { href: "/saldo", label: t("nav.balance") },
        ]
      : []),
  ];

  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;
  const displayName = (user?.user_metadata?.full_name as string | undefined) || user?.email?.split("@")[0] || "";

  const renderDropdown = () => {
    if (!dropdownOpen || !navSearch.trim()) return null;
    if (!games) {
      return (
        <div className="search-dropdown" onMouseDown={(e) => e.preventDefault()}>
          <div className="sd-empty">Loading…</div>
        </div>
      );
    }
    if (filtered.length === 0) {
      return (
        <div className="search-dropdown" onMouseDown={(e) => e.preventDefault()}>
          <div className="sd-empty">📭 No results for &quot;{navSearch}&quot;</div>
        </div>
      );
    }
    return (
      <div className="search-dropdown" onMouseDown={(e) => e.preventDefault()}>
        {filtered.map((gr) => {
          const d = gr.display;
          const multi = gr.variants.length > 1;
          const href = d.external_url || `/game/${d.slug}`;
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
          const close = () => { setDropdownOpen(false); setMobileSearchOpen(false); };
          return d.external_url ? (
            <a key={d.id} href={href} target="_blank" rel="noopener noreferrer" className="sd-row" onClick={close}>
              {inner}
            </a>
          ) : (
            <Link key={d.id} href={href} className="sd-row" onClick={close}>
              {inner}
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <nav className="nav">
      <div className="nav-inner">
        <Link href="/" className="nav-logo">
          <img src={LOGO_URL} alt="Skyra" />
          <span className="brand">SKYRA STORE</span>
        </Link>

        {/* Inline search — full input on desktop, icon-triggered drawer on
            mobile so the nav bar doesn't overflow next to the burger. */}
        <form
          className="nav-search"
          onSubmit={(e) => { e.preventDefault(); submitSearch(navSearch); }}
          style={{ position: "relative" }}
        >
          <input
            type="search"
            placeholder={t("search.placeholder")}
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={(e) => { if (e.key === "Escape") setDropdownOpen(false); }}
            aria-label={t("search.placeholder")}
          />
          {renderDropdown()}
        </form>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          <button
            className="nav-search-icon"
            type="button"
            aria-label={t("search.placeholder")}
            onClick={() => { setMobileSearchOpen((o) => !o); ensureGames(); }}
          >
            <SearchIcon size={18} />
          </button>
          {isAuthed ? (
            <button
              className="nav-cta"
              onClick={() => setOpen((o) => !o)}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px 6px 6px" }}
              aria-label={displayName}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="" width={26} height={26} style={{ borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <span style={{ width: 26, height: 26, borderRadius: "50%", background: "#dbeafe", color: "#1a52b8", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <UserIcon size={14} />
                </span>
              )}
              <span style={{ maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayName}</span>
            </button>
          ) : (
            <Link href="/login" className="nav-cta">{t("nav.login")}</Link>
          )}
          <button
            className="nav-burger"
            aria-label={t("a11y.open_menu")}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileSearchOpen && (
        <form
          className="nav-mobile-search"
          onSubmit={(e) => { e.preventDefault(); submitSearch(navSearch); }}
          style={{ position: "relative" }}
        >
          <SearchIcon size={16} />
          <input
            type="search"
            placeholder={t("search.placeholder")}
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={(e) => { if (e.key === "Escape") { setDropdownOpen(false); setMobileSearchOpen(false); } }}
            autoFocus
          />
          <button type="button" onClick={() => setMobileSearchOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
          {renderDropdown()}
        </form>
      )}

      {open && (
        <div className="nav-drawer">
          {isAuthed && (
            <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,.12)", display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="" width={36} height={36} style={{ borderRadius: "50%" }} />
              ) : (
                <span style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,.15)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <UserIcon size={18} />
                </span>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: ".9rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayName}</div>
                <div style={{ fontSize: ".72rem", opacity: .7, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email}</div>
              </div>
            </div>
          )}
          {items.map((it) => (
            <Link key={it.href} href={it.href} onClick={() => setOpen(false)}>
              {it.label}
            </Link>
          ))}
          {isAuthed && (
            <button
              onClick={async () => { await signOut(); setOpen(false); }}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "none", border: 0, color: "inherit",
                padding: "10px 16px", font: "inherit", textAlign: "left",
                cursor: "pointer", opacity: .8,
              }}
            >
              <LogOut size={14} /> Sign Out
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
