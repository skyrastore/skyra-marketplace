"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Menu, X, LogOut, User as UserIcon, Search as SearchIcon } from "lucide-react";
import { useI18n } from "./i18n-provider";
import { useAuth } from "./auth-provider";

const LOGO_URL = "https://lh3.googleusercontent.com/d/1HmBuyY8D5ccBUUAP-GsCuiTNxpxsaDsu";

export function SiteNav() {
  const { t } = useI18n();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [navSearch, setNavSearch] = useState(() => searchParams.get("q") || "");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const isAuthed = !!user;

  // Reflect URL ?q= back into the nav input so the typed query survives
  // route changes and refreshes.
  useEffect(() => {
    setNavSearch(searchParams.get("q") || "");
  }, [searchParams]);

  // Submit nav search: on the home page, just scroll + set via query string
  // (the home page picks up ?q= and primes its own search state). On any
  // other page, navigate home with the query.
  const submitSearch = (value: string) => {
    const q = value.trim();
    if (!q) return;
    const target = `/?q=${encodeURIComponent(q)}`;
    if (pathname === "/") {
      router.replace(target);
    } else {
      router.push(target);
    }
    setMobileSearchOpen(false);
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
        >
          <input
            type="search"
            placeholder={t("search.placeholder")}
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            aria-label={t("search.placeholder")}
          />
        </form>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          <button
            className="nav-search-icon"
            type="button"
            aria-label={t("search.placeholder")}
            onClick={() => setMobileSearchOpen((o) => !o)}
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
        >
          <SearchIcon size={16} />
          <input
            type="search"
            placeholder={t("search.placeholder")}
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            autoFocus
          />
          <button type="button" onClick={() => setMobileSearchOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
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
