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
        Skyra Store accepts all major Indonesian payment channels through our licensed payment aggregator:
      </p>
      <ul>
        <li><strong>QRIS</strong> &mdash; scan the QR code with any Indonesian banking app.</li>
        <li><strong>E-wallets:</strong> GoPay, OVO, DANA, ShopeePay.</li>
        <li><strong>Virtual Account:</strong> BCA, Mandiri, BRI, BNI and other participating banks.</li>
        <li><strong>Retail Outlets:</strong> Alfamart and Indomaret where supported.</li>
        <li><strong>Credit / Debit Cards:</strong> Visa, Mastercard where enabled.</li>
      </ul>
      <p>
        For international customers, selected products may also be payable via PayPal or Wise through manual confirmation. See the product page for availability.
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
