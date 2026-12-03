import { Suspense } from "react";
import { LegalPage } from "@/components/legal-page";

export const metadata = {
  title: "About Us · Skyra Store",
  description:
    "Skyra Store is an Indonesian digital marketplace for game top-ups, platform vouchers and in-game credit. Learn more about our mission, products and operations.",
};

export default function AboutPage() {
  return (
    <Suspense fallback={null}>
      <AboutContent />
    </Suspense>
  );
}

function AboutContent() {
  return (
    <LegalPage title="About Us" updated="2026-12-03">
      <p>
        Skyra Store is a digital marketplace for game top-ups, platform vouchers and in-game credit, operated from Sidoarjo, Indonesia. We make it fast and safe to recharge the games and subscriptions you already play, in the currency you already use, without ever leaving your browser.
      </p>

      <h2>What We Sell</h2>
      <ul>
        <li><strong>Game Top-Ups:</strong> Mobile Legends, Free Fire, PUBG Mobile, Roblox, Sky: Children of the Light, Genshin Impact, Honor of Kings and more.</li>
        <li><strong>Platform Vouchers:</strong> Google Play, Steam Wallet, Garena Shells, PlayStation Network and other digital codes.</li>
        <li><strong>Subscription Vouchers:</strong> Canva Pro, Netflix, YouTube Premium, Spotify and similar monthly services where legally supplied.</li>
        <li><strong>Specialty Services:</strong> Sky via Gift, Heartopia top-ups, and Joki boosting services for selected titles.</li>
      </ul>

      <h2>How We Work</h2>
      <p>
        Most orders are processed automatically within minutes through direct supplier integrations and verified publisher channels. Specialty services (Sky gift, Heartopia, and selected manual products) are handled by our team and typically completed within a few hours, with the status visible on your order page in real time.
      </p>
      <p>
        Every order generates a unique tracking code (<code>SKY-YYYYMMDD-XXXXXX</code>) that you can share with support for fast resolution. Payment is handled through licensed Indonesian payment aggregators &mdash; QRIS, e-wallets, virtual accounts and card schemes &mdash; so your financial details never touch our servers directly.
      </p>

      <h2>Why Skyra</h2>
      <ul>
        <li><strong>Transparent pricing:</strong> Fees, totals and expected delivery windows are displayed before you pay.</li>
        <li><strong>Protected payments:</strong> All transactions pass through PCI-DSS compliant aggregators with bank-grade encryption.</li>
        <li><strong>Refund-backed:</strong> Failed automatic orders are refunded in full. See our <a href="/refund">Refund Policy</a> for the full details.</li>
        <li><strong>Local support:</strong> Our customer-support team responds in Bahasa Indonesia and English, usually in under five minutes during operating hours.</li>
      </ul>

      <h2>Operations</h2>
      <p>
        Skyra Store operates from <strong>Sidoarjo, East Java, Indonesia</strong>. We do not maintain physical storefronts; all products are fulfilled digitally and delivered directly to the account identifier you provide at checkout. Support is available 24/7 through the channels listed on the <a href="/contact">Contact page</a>.
      </p>

      <h2>Legal</h2>
      <p>
        Your use of Skyra Store is governed by our <a href="/terms">Website Terms and Conditions</a>, <a href="/user-terms">User Terms &amp; Conditions</a> and <a href="/privacy">Privacy Policy</a>. By making a purchase, you confirm that you have read and agree to all three.
      </p>
    </LegalPage>
  );
}
