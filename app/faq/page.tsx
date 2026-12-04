import { Suspense } from "react";
import { LegalPage, SupportChannels } from "@/components/legal-page";

export const metadata = {
  title: "FAQ · Skyra Store",
  description:
    "Frequently asked questions about Skyra Store: ordering, payment, processing time, order tracking, account safety and support.",
};

export default function FaqPage() {
  return (
    <Suspense fallback={null}>
      <FaqContent />
    </Suspense>
  );
}

function FaqContent() {
  return (
    <LegalPage title="Frequently Asked Questions" updated="2026-12-03">
      <p>
        These answers cover the most common questions about ordering, payment, processing time and account safety on <a href="https://skyra.id">skyra.id</a>. For anything not covered here, please reach our support team &mdash; details at the bottom of this page.
      </p>

      <h2>What Services Does Skyra Store Provide?</h2>
      <p>
        Skyra Store is a digital marketplace for <strong>game top-ups and digital vouchers</strong>. We sell:
      </p>
      <ul>
        <li><strong>Game top-ups:</strong> direct crediting of in-game currency or diamonds to your account (Mobile Legends, Free Fire, PUBG Mobile, Sky: Children of the Light, Genshin Impact, Honor of Kings and more).</li>
        <li><strong>Platform &amp; wallet vouchers:</strong> Google Play, Steam Wallet, Garena Shells, PlayStation Network and similar codes.</li>
        <li><strong>App &amp; streaming subscriptions:</strong> Canva Pro, Netflix, YouTube Premium, Spotify and other legally-supplied subscription codes.</li>
        <li><strong>Specialty services:</strong> Sky via Gift, Heartopia top-ups, and manual services for selected titles.</li>
      </ul>
      <p>
        All products are digital. Nothing is shipped physically. The complete list is on the homepage at <a href="https://skyra.id">skyra.id</a>.
      </p>

      <h2>Are the Products Legal and Official?</h2>
      <p>
        Yes. Every top-up and voucher on Skyra Store is sourced from either (i) the publisher&rsquo;s own authorised channel (direct top-up API, official distribution portal), or (ii) licensed supplier partners that have themselves purchased the inventory from the publisher. We do not resell codes obtained through credit-card fraud, chargeback schemes, carding, hacked accounts, or any other unauthorised means.
      </p>
      <p>
        If a transaction is flagged as suspicious or appears to originate from an illicit source, Skyra reserves the right to delay, refuse or reverse the order and cooperate with the publisher and relevant authorities. We also follow the AML/CFT and sanctions-screening requirements applicable to Indonesian e-commerce merchants.
      </p>

      <h2>How Do You Protect Customer Data?</h2>
      <p>
        Skyra Store takes customer-data protection seriously and complies with Indonesian Law No. 27 of 2022 on Personal Data Protection (UU 27/2022 PDP). In summary:
      </p>
      <ul>
        <li><strong>Encryption in transit:</strong> every page on <code>skyra.id</code> is served over HTTPS with modern TLS.</li>
        <li><strong>No full card data on our servers:</strong> card numbers and card expiry details are collected and processed directly by our licensed payment service provider, never stored by Skyra.</li>
        <li><strong>Limited access:</strong> customer records (order history, contact details, Account IDs) are accessible only to authorised operations personnel for the purpose of fulfilling and supporting your orders.</li>
        <li><strong>We never sell your data.</strong> We do not share Account details, purchase history or contact information with advertising networks for their own independent use.</li>
        <li><strong>Login credentials</strong> (for the small number of products that require them) are stored encrypted, used only to process the specific order, and deleted once the order is complete. We also recommend changing your password afterwards.</li>
      </ul>
      <p>
        The full policy is on our <a href="/privacy">Privacy Policy page</a>, including your rights of access, correction, erasure, data portability and complaint.
      </p>

      <h2>How Do I Place an Order?</h2>
      <ol>
        <li>Open the game or product page on <a href="https://skyra.id">skyra.id</a>.</li>
        <li>Enter your <strong>Account ID</strong> (and Server / Zone where applicable). Double-check it before continuing &mdash; a wrong ID is one of the few cases a refund is not available.</li>
        <li>Select the top-up or voucher amount you want.</li>
        <li>Pick a payment method and complete payment.</li>
        <li>Wait on the order status page. Most orders are processed automatically within minutes.</li>
      </ol>

      <h2>How Long Does Processing Take?</h2>
      <p>
        Standard automated products (game top-ups, platform vouchers) usually complete in <strong>5 to 30 minutes</strong> from the moment payment is confirmed. Specialty services such as Sky via Gift or manual boosting may take longer and have their own estimated windows shown on the order page.
      </p>
      <p>
        If your order is still pending more than one hour after payment and the status page does not show progress, please contact support with your order number so we can investigate.
      </p>

      <h2>What Payment Methods Are Available?</h2>
      <p>
        Skyra Store processes payments through a licensed Indonesian payment aggregator. The following channels are currently live at checkout:
      </p>
      <ul>
        <li><strong>QRIS</strong> &mdash; scan the QR code with any Indonesian banking or e-wallet app.</li>
        <li><strong>Virtual Account:</strong> BCA, Mandiri, BRI, BNI.</li>
      </ul>
      <p>
        Additional channels (e-wallet, retail, credit / debit card) may be added over time as our aggregator enables them. The checkout page always shows the exact list of methods available for your order.
      </p>

      <h2>What Happens if My Order Fails or I Entered the Wrong ID?</h2>
      <p>
        If the payment was successful but the product could not be delivered through no fault of your own, you are entitled to a full refund. If the failure is caused by a wrong Account ID, Server, Zone or region entered at checkout, the refund is generally not available because the product has already been delivered to the destination you specified.
      </p>
      <p>
        The complete rules, eligibility and processing timelines are documented in our <a href="/refund">Refund Policy</a>. Contact support within seven calendar days of the transaction so we can investigate and resolve the issue.
      </p>

      <h2>How Do I Check My Order Status?</h2>
      <p>
        Every order has a unique code in the format <code>SKY-YYYYMMDD-XXXXXX</code> (e.g. <code>SKY-20261203-A1B2C3</code>). You can use this code in three ways:
      </p>
      <ul>
        <li>Open the order status page directly at <code>skyra.id/order/&lt;your-code&gt;</code>.</li>
        <li>Visit <a href="/lacak">skyra.id/lacak</a> and enter your order code.</li>
        <li>Sign in to your Skyra account and open <a href="/riwayat">Order History</a> for the full list.</li>
      </ul>
      <p>
        The status page shows the current state (waiting payment, processing, delivered, failed), the product delivered and the payment receipt reference.
      </p>

      <h2>Is It Safe? Do I Need to Share My Account Password?</h2>
      <p>
        Skyra Store is designed so that <strong>you never share your in-game password</strong> for ordinary top-ups. We only use the information required by the publisher to deliver the credit to your account:
      </p>
      <ul>
        <li><strong>Direct Top-Up (most games):</strong> only your public Account ID (and Server / Zone where required). <strong>Password is not requested and should never be shared.</strong></li>
        <li><strong>Voucher &amp; Gift Code products:</strong> we deliver a code that you redeem yourself. Nothing on your account is touched.</li>
        <li><strong>Sky via Gift:</strong> the gift is sent to your in-game friend list. Only your public in-game name is required.</li>
        <li><strong>Top-Up via Login (Sky via Login, Heartopia 1, Roblox Login):</strong> login details are required to process the purchase, submitted only through the order form and deleted after the order is completed. Please change your password afterwards.</li>
        <li><strong>Boosting / Specialty services:</strong> login details are required for the duration of the service and only through a dedicated secure handover channel. These services are opt-in and clearly labelled on the product page. Change your password immediately after the service is completed.</li>
      </ul>
      <p>
        If anyone claiming to represent Skyra asks for your password outside the service types above, please report it immediately through any of the support channels.
      </p>

      <h2>How Do I Contact Support?</h2>
      <p>
        We respond 24/7 and aim to reply within five minutes during peak hours. Include your order code (<code>SKY-YYYYMMDD-XXXXXX</code>) in your first message so we can help you faster.
      </p>
      <SupportChannels />
    </LegalPage>
  );
}
