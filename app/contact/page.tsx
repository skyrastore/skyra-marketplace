import { Suspense } from "react";
import { LegalPage, SupportChannels } from "@/components/legal-page";

export const metadata = {
  title: "Contact · Skyra Store",
  description:
    "Get in touch with Skyra Store support. Email, Instagram, WhatsApp. Operating from Sidoarjo, Indonesia.",
};

export default function ContactPage() {
  return (
    <Suspense fallback={null}>
      <ContactContent />
    </Suspense>
  );
}

function ContactContent() {
  return (
    <LegalPage title="Contact Us" updated="2026-12-03">
      <p>
        Have a question about an order, payment, refund or product? Reach us through any of the channels below. We respond 24/7 and aim to reply within five minutes during peak hours.
      </p>

      <h2>Customer Support Channels</h2>
      <SupportChannels />

      <h2>What to Include in Your First Message</h2>
      <ul>
        <li>Your order number, if the question is about a specific order (format: <code>SKY-YYYYMMDD-XXXXXX</code>).</li>
        <li>The game, product or voucher name.</li>
        <li>Your Account ID, Server or Zone (if relevant).</li>
        <li>Screenshots of the payment receipt or any error message.</li>
        <li>A short description of what happened and what you expected.</li>
      </ul>

      <h2>Operating Area</h2>
      <p>
        Skyra Store is operated from <strong>Sidoarjo, East Java, Indonesia</strong>. All transactions are processed digitally &mdash; we do not maintain a physical storefront or walk-in service. Products are delivered directly to the account identifier you submit at checkout.
      </p>

      <h3>Business Address</h3>
      <address style={{ fontStyle: "normal", lineHeight: 1.7 }}>
        <strong>Skyra Store</strong>
        <br />
        {/* TODO(Hera): ganti placeholder di bawah dengan alamat lengkap untuk verifikasi iPaymu */}
        [Nama Jalan &amp; Nomor]
        <br />
        [Kelurahan], [Kecamatan]
        <br />
        Sidoarjo, Jawa Timur [Kode Pos]
        <br />
        Indonesia
      </address>

      <h2>Response Times</h2>
      <ul>
        <li><strong>WhatsApp &amp; Instagram DM:</strong> under 5 minutes during peak hours, up to 1 hour overnight.</li>
        <li><strong>Email:</strong> up to 24 hours on business days.</li>
        <li><strong>Refund requests:</strong> 1&ndash;3 business days for review, see <a href="/refund">Refund Policy</a>.</li>
      </ul>

      <h2>Report an Issue</h2>
      <p>
        To report fraud, unauthorised transactions, suspected misuse of the Platform, prohibited content or technical bugs, use any of the support channels above and tag the message <strong>REPORT</strong>. We review every report and may request additional details for verification.
      </p>

      <h2>Legal &amp; Policies</h2>
      <p>
        Full legal information is available on these pages: <a href="/terms">Website Terms and Conditions</a>, <a href="/user-terms">User Terms &amp; Conditions</a>, <a href="/privacy">Privacy Policy</a>, <a href="/refund">Refund Policy</a>, <a href="/about">About Us</a>.
      </p>
    </LegalPage>
  );
}
