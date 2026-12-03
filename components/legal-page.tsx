"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { SiteNav } from "./site-nav";
import { SiteFooter } from "./site-footer";

function IgSvg() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

const SUPPORT_EMAIL = "support@skyra.id";
const ADMIN_WA = "6285183346300";
const ADMIN_WA_DISPLAY = "+62 851-8334-6300";
const INSTAGRAM_HANDLE = "skyra_store2";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <>
      <SiteNav />
      <main className="legal-page">
        <div className="legal-container">
          <Link href="/" className="legal-back">
            <ArrowLeft size={14} /> Back to Home
          </Link>
          <h1 className="legal-title">{title}</h1>
          <div className="legal-updated">Updated at {updated}</div>
          <hr className="legal-divider" />
          <div className="legal-body">{children}</div>
          <div className="legal-foot-nav">
            <Link href="/about">About Us</Link>
            <span>·</span>
            <Link href="/contact">Contact</Link>
            <span>·</span>
            <Link href="/refund">Refund Policy</Link>
            <span>·</span>
            <Link href="/faq">FAQ</Link>
            <span>·</span>
            <Link href="/terms">Website Terms and Conditions</Link>
            <span>·</span>
            <Link href="/user-terms">User Terms &amp; Conditions</Link>
            <span>·</span>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

/**
 * Three clickable channel cards (email, Instagram, WhatsApp).
 * Drop into any legal page's Contact / Customer Support section.
 * Each whole card is a link (icon + label + value).
 */
export function SupportChannels() {
  return (
    <div className="legal-support">
      <a
        href={`mailto:${SUPPORT_EMAIL}`}
        className="legal-support-card"
        aria-label={`Email ${SUPPORT_EMAIL}`}
      >
        <span className="legal-support-icon" data-kind="mail">
          <Mail size={22} />
        </span>
        <span className="legal-support-text">
          <span className="legal-support-label">Email</span>
          <span className="legal-support-value">{SUPPORT_EMAIL}</span>
        </span>
      </a>
      <a
        href={`https://instagram.com/${INSTAGRAM_HANDLE}`}
        target="_blank"
        rel="noopener noreferrer"
        className="legal-support-card"
        aria-label={`Instagram @${INSTAGRAM_HANDLE}`}
      >
        <span className="legal-support-icon" data-kind="ig">
          <IgSvg />
        </span>
        <span className="legal-support-text">
          <span className="legal-support-label">Instagram</span>
          <span className="legal-support-value">@{INSTAGRAM_HANDLE}</span>
        </span>
      </a>
      <a
        href={`https://wa.me/${ADMIN_WA}`}
        target="_blank"
        rel="noopener noreferrer"
        className="legal-support-card"
        aria-label={`WhatsApp ${ADMIN_WA_DISPLAY}`}
      >
        <span className="legal-support-icon" data-kind="wa">
          <MessageCircle size={22} />
        </span>
        <span className="legal-support-text">
          <span className="legal-support-label">WhatsApp</span>
          <span className="legal-support-value">{ADMIN_WA_DISPLAY}</span>
        </span>
      </a>
    </div>
  );
}
