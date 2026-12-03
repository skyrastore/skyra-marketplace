import { Suspense } from "react";
import { LegalPage, SupportChannels } from "@/components/legal-page";

export const metadata = {
  title: "Refund Policy · Skyra Store",
  description:
    "How Skyra Store handles refunds for failed, incorrect or undelivered game top-ups and digital products.",
};

export default function RefundPage() {
  return (
    <Suspense fallback={null}>
      <RefundContent />
    </Suspense>
  );
}

function RefundContent() {
  return (
    <LegalPage title="Refund Policy" updated="2026-12-03">
      <p>
        This Refund Policy explains how Skyra Store (&ldquo;Skyra&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) handles refund requests for digital products purchased through <a href="https://skyra.id">skyra.id</a>. It supplements the <a href="/user-terms">User Terms &amp; Conditions</a> and applies to every purchase, top-up and voucher sold on the Platform.
      </p>

      <h2>When a Refund Is Available</h2>
      <p>You are eligible for a full refund where any of the following occurs through no fault of your own:</p>
      <ul>
        <li>Your payment is successfully charged but the product cannot be delivered (automatic processing failure).</li>
        <li>The product is delivered incorrectly due to a Skyra system error, wrong supplier mapping or incorrect product configuration on our side.</li>
        <li>You are charged twice for the same order due to a payment-gateway or Platform error.</li>
        <li>The product you received materially differs from the product listed on the order page at the time of purchase.</li>
      </ul>

      <h2>When a Refund Is Not Available</h2>
      <p>Refunds will generally not be issued for:</p>
      <ul>
        <li>Products successfully delivered, credited, redeemed or activated on the destination account.</li>
        <li>Wrong Account ID, Server, Zone, platform or region entered by you at checkout.</li>
        <li>Products you no longer want, changed your mind about, or purchased in error.</li>
        <li>Products incompatible with your account, device, platform, region, publisher or service.</li>
        <li>Delivery failures caused by publisher, game, platform or third-party limitations outside Skyra&rsquo;s control (e.g. account bans, region locks, maintenance by the publisher).</li>
        <li>Transactions flagged as fraudulent, abusive, resold without permission, or in breach of these terms, the User Terms, or applicable law.</li>
      </ul>

      <h2>How to Request a Refund</h2>
      <ol>
        <li>Contact customer support within <strong>7 calendar days</strong> of the transaction date through the channels below.</li>
        <li>Provide your order number (format: <code>SKY-YYYYMMDD-XXXXXX</code>), payment receipt, Account ID, product name, and a clear description of the issue.</li>
        <li>Attach screenshots, error messages or any evidence that helps us verify the problem.</li>
        <li>Allow up to <strong>1&ndash;3 business days</strong> for investigation. We may contact the publisher, payment partner or supplier for verification.</li>
      </ol>

      <h2>How Refunds Are Processed</h2>
      <p>
        Approved refunds are issued to the original payment method where operationally possible. If that is not feasible (closed account, expired card, unsupported channel), the refund is issued as Skyra Wallet balance usable on future purchases. Processing times depend on your bank, card scheme or e-wallet:
      </p>
      <ul>
        <li>QRIS, e-wallet (OVO, DANA, ShopeePay, GoPay): 1&ndash;3 business days.</li>
        <li>Virtual Account (BCA, Mandiri, BRI, BNI, and others): 3&ndash;7 business days.</li>
        <li>Credit card: 7&ndash;14 business days (subject to issuer).</li>
        <li>Skyra Wallet credit: instant on approval.</li>
      </ul>

      <h2>Partial Refunds</h2>
      <p>
        Where only part of an order fails or is incorrectly delivered, Skyra may issue a partial refund corresponding to the portion affected, with the remainder of the order left intact. The partial amount will be clearly stated in the resolution message.
      </p>

      <h2>Non-Refundable Methods</h2>
      <p>
        International top-ups paid via PayPal or Wise are generally <strong>non-refundable</strong> once the manual confirmation has been received. This is because the payment is processed outside the standard Indonesian payment-channel refund flow and carries foreign-exchange risk. In cases of Skyra&rsquo;s own error, we will still remedy the issue through store credit or replacement.
      </p>

      <h2>Chargebacks</h2>
      <p>
        If you dispute a transaction directly with your bank or card issuer without first contacting Skyra, we reserve the right to suspend your Account, block future transactions and pursue recovery of any goods delivered. Please contact support first so we can resolve the issue amicably.
      </p>

      <h2>Contact for Refund Requests</h2>
      <p>Reach us through any channel below. Include your order number in the first message to speed up resolution.</p>
      <SupportChannels />
    </LegalPage>
  );
}
