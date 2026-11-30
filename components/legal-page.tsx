"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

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
          <Link href="/terms">Website Terms and Conditions</Link>
          <span>·</span>
          <Link href="/user-terms">User Terms &amp; Conditions</Link>
          <span>·</span>
          <Link href="/privacy">Privacy Policy</Link>
        </div>
      </div>
    </main>
  );
}
