import { Suspense } from "react";
import { LegalPage, SupportChannels } from "@/components/legal-page";

export const metadata = {
  title: "User Terms & Conditions · Skyra Store",
  description: "The terms that govern your account, purchases and use of Skyra Store products.",
};

// Suspense wrapper: SiteNav inside LegalPage reads useSearchParams, which
// Next 15 refuses to statically prerender without a boundary.
export default function UserTermsPage() {
  return (
    <Suspense fallback={null}>
      <UserTermsContent />
    </Suspense>
  );
}

function UserTermsContent() {
  return (
    <LegalPage title="User Terms & Conditions" updated="2026-11-30">
      <p>
        These User Terms and Conditions (&ldquo;User Terms&rdquo;) govern your registration, account access, purchase, redemption and use of the digital game top-ups, in-game vouchers, platform and subscription vouchers, and any other digital products made available by Skyra Store (&ldquo;Skyra Products&rdquo;) through the website located at <a href="https://skyra.id">skyra.id</a> (the &ldquo;Platform&rdquo;).
      </p>
      <p>
        By accessing or using the Platform, creating an Account, making a purchase, redeeming any Skyra Products, or otherwise using any services provided by Skyra, you acknowledge that you have read, understood and agree to be legally bound by these User Terms, together with our <a href="/terms">Website Terms and Conditions</a> and <a href="/privacy">Privacy Policy</a>.
      </p>
      <p>
        For the purposes of these User Terms, &ldquo;Skyra&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; and &ldquo;our&rdquo; refer to Skyra Store, the operator of the Platform.
      </p>

      <h2>Business Information</h2>
      <p>Skyra Store is operated as a sole proprietorship under the following details:</p>
      <ul>
        <li><strong>Operator:</strong> Hera Ayu Octaviany (sole proprietorship)</li>
        <li><strong>Business name:</strong> Skyra Store</li>
        <li><strong>Address:</strong> Jln. Persatuan 1 No. 101, Wonoplintahan, Prambon, Sidoarjo, Jawa Timur 61264, Indonesia</li>
        <li><strong>Email:</strong> <a href="mailto:support@skyra.id">support@skyra.id</a></li>
        <li><strong>WhatsApp:</strong> +62 851-8334-6300</li>
        <li><strong>Transaction currency:</strong> Indonesian Rupiah (IDR)</li>
        <li><strong>Payment methods:</strong> QRIS and Virtual Account (BCA, Mandiri, BRI, BNI), via a licensed Indonesian payment aggregator.</li>
      </ul>

      <h2>Changes to These Terms</h2>
      <p>
        We may amend these User Terms at any time by posting the amended User Terms on the Platform. Any amendments shall take effect upon posting, unless otherwise stated. Your continued access to or use of the Platform, or continued purchase, redemption or use of Skyra Products, after such amendments are posted constitutes your acceptance of the amended User Terms.
      </p>
      <p>
        Skyra reserves the right to refuse to provide the Skyra Products to anyone, for any reason, at any time. Your use of Skyra Products and the Platform is at your sole risk.
      </p>

      <h2>Account &amp; Registration</h2>
      <p>
        To register in the Platform, you must (i) sign up to acquire a Skyra account (&ldquo;Account&rdquo;), and (ii) be at least 18 years old. If you are under 18 (or the equivalent minimum age in your jurisdiction), we require you to obtain permission from your legal guardian to register for an Account and that the legal guardian agrees to these User Terms.
      </p>
      <p>
        You are responsible for ensuring that your login credentials remain confidential at all times and for notifying us if you believe your Account has been compromised. We are not responsible for losses arising from your failure to meet these conditions, except to the extent caused by our fault or where otherwise required by applicable law.
      </p>

      <h2>General User Obligations</h2>
      <p>As a user of Skyra Products, you agree not to:</p>
      <ul>
        <li>use Skyra Products in any way that violates applicable law or for any unlawful purpose;</li>
        <li>disparage, tarnish or otherwise harm Skyra, our Platform or Skyra Products;</li>
        <li>make any unauthorised use of or access to Skyra Products, including collecting usernames or email addresses of users for the purpose of sending unsolicited email, or creating Accounts by automated means or under false pretences;</li>
        <li>use a buying agent or purchasing agent to make purchases using Skyra Products and thereafter charge others for such use;</li>
        <li>attempt to impersonate another user or person, or use another user&rsquo;s username;</li>
        <li>use any information obtained from the Platform to harass, abuse or harm another person;</li>
        <li>systematically retrieve data or other content from the Platform to create or compile, directly or indirectly, a collection, compilation, database or directory without our written permission;</li>
        <li>circumvent, disable or otherwise interfere with security-related features of the Platform;</li>
        <li>engage in unauthorised framing of or linking to the Platform or Skyra Products;</li>
        <li>trick, defraud or mislead us or other users, especially in any attempt to learn sensitive Account information such as user passwords;</li>
        <li>make improper use of our support services or submit false reports of abuse or misconduct;</li>
        <li>engage in any automated use of the system, such as using scripts, data-mining tools, bots or similar data-gathering tools;</li>
        <li>interfere with, disrupt or create an undue burden on the Platform or the networks connected to it;</li>
        <li>decipher, decompile, disassemble or reverse engineer any of the software comprising the Platform;</li>
        <li>attempt to bypass any measures of the Platform designed to prevent or restrict access;</li>
        <li>harass, annoy, intimidate or threaten any of our employees or agents.</li>
      </ul>

      <h2>Products &amp; Services</h2>
      <p>
        Skyra Products are digital products made available on the Platform. They include, among others:
      </p>
      <ul>
        <li><strong>Game top-ups</strong> — direct top-up to a player&rsquo;s game account by game ID / server ID (for example, diamonds, UC, gold and similar in-game currencies);</li>
        <li><strong>In-game vouchers</strong> — digital codes redeemed inside a specific game;</li>
        <li><strong>Platform &amp; wallet vouchers</strong> — digital codes redeemed on platforms such as Google Play, PlayStation, Steam and digital wallets;</li>
        <li><strong>App &amp; streaming subscriptions</strong> — top-up and subscription codes for apps and streaming services;</li>
        <li><strong>Services</strong> — personal services such as rank-up, event-run, questing and account-handling, performed by trusted service providers.</li>
      </ul>
      <p>
        The exact catalogue, availability, price, denomination and delivery channel of each Skyra Product may differ by game publisher, service provider, region, payment method or regulatory requirement, and may change from time to time without prior notice.
      </p>

      <h2>Payment, Purchase &amp; Transactions</h2>
      <p>
        You undertake to make all payments promptly and in accordance with any rules or guidelines issued by Skyra from time to time, and shall not be entitled to withhold payment of all or any part of the price.
      </p>
      <p>
        Before payment is completed, the Platform will display the product description, price in Indonesian Rupiah, any applicable admin fee, payment method and the order summary. You should check the product, game, server, Account details, region, quantity and amount carefully before confirming payment.
      </p>
      <p>
        Payments are processed through licensed third-party payment service providers. Skyra does not store your full credit or debit card number or card expiry details — these are collected and processed directly by the relevant payment service provider, where applicable. Skyra may process payment-related information such as payment method, transaction details, payment status, masked card details, payment identifiers and other information required to process the transaction.
      </p>
      <p>
        You are solely responsible for the use of your payment channel. Skyra shall have no liability to you or any third party for any unauthorised use of your payment channel or where your payment account has been compromised; in such circumstances it is your responsibility to inform your payment-channel provider.
      </p>
      <p>
        Any taxes, duties, currency-exchange fees, data charges or other applicable charges in relation to your purchases shall be borne by you.
      </p>
      <p>
        Skyra, or your chosen payment channel, has the sole discretion to accept or decline a transaction for any reason, and Skyra shall not be held liable to you if a transaction is declined.
      </p>
      <p>
        Skyra reserves the right to deny payments from suspicious buyers. If a transaction is flagged as suspicious, delivery may be delayed until Skyra can verify its legitimacy. The determination of what amounts to suspiciousness shall be at Skyra&rsquo;s sole and absolute discretion. You acknowledge that under the laws of certain jurisdictions, Skyra may be obligated to report suspicious transactions to the relevant authorities.
      </p>

      <h2>Digital Delivery &amp; Fulfilment</h2>
      <p>
        Skyra Products are digital products and are delivered electronically — by crediting the relevant game account, by sending a voucher code, by making the digital product available in your Account, or through any other electronic fulfilment method stated at checkout.
      </p>
      <p>
        Delivery is generally processed automatically after successful payment confirmation, subject to payment-channel processing, fraud screening, publisher or platform availability, system availability and any additional verification required by Skyra. Delivery time varies by product — most game top-ups and vouchers are delivered within 5 minutes; personal services and certain manual products may take longer and will state an estimated completion time at checkout.
      </p>
      <p>
        Delivery is based on the Account identifiers, server, platform information and product selection submitted by you at the time of transaction. Except where otherwise required by applicable law, Skyra shall not be liable for any failed delivery, incorrect delivery, non-redemption or loss arising from inaccurate, incomplete or incorrect details provided by you.
      </p>
      <p>
        Unless you notify Skyra of a delivery or product issue within a reasonable time after becoming aware of it, Skyra Products that have been successfully delivered, credited, redeemed, used or activated will be treated as accepted by you. This does not affect any mandatory consumer-protection rights that cannot lawfully be excluded under applicable law.
      </p>

      <h2>Refunds &amp; Cancellations</h2>
      <p>
        All purchases of Skyra Products are generally final once the relevant Skyra Product has been successfully delivered, credited, redeemed, used, activated or made available to the recipient Account, game account, wallet, platform account or other destination you selected.
      </p>
      <p>
        We do not generally provide refunds, cancellations, reversals or exchanges for completed transactions where the Skyra Product has been correctly supplied in accordance with your order. This includes where you have changed your mind, selected the wrong product, entered incorrect Account or server details, failed to redeem the product within the applicable validity period, no longer require the product, or purchased a product that is incompatible with your intended account, device, platform, game, region or service.
      </p>
      <p>
        Nothing in these User Terms excludes or limits any mandatory consumer-protection rights, statutory guarantees, legal warranties, refund rights or other remedies that cannot lawfully be excluded under the law applicable to you. Where Skyra Products are faulty, not as described, not delivered, or incorrectly delivered due to Skyra&rsquo;s fault, Skyra will provide the remedy required by applicable law — this may include correction, replacement, re-credit, refund, cancellation or another legally required remedy.
      </p>
      <p>
        To request a refund, cancellation, correction, replacement, re-credit or other remedy, you must contact Skyra customer support within a reasonable time after becoming aware of the issue and provide the relevant transaction details, including the order number, payment receipt, Account details, product details, error message and any screenshots or other information reasonably required for verification.
      </p>
      <p>
        We may require reasonable time to investigate the transaction, including verification with game publishers, service partners, payment partners or other third parties. Skyra may refuse a refund or other requested remedy where the transaction was correctly processed and delivered in accordance with your instructions, where the issue was caused by incorrect information you provided, where the product has been successfully redeemed or consumed, where the request is fraudulent or abusive, or where Skyra is not legally required to provide the requested remedy.
      </p>
      <p>
        Where a refund is approved, Skyra may process the refund through the original payment method, store credit or any other method permitted by applicable law and operationally available. Timing may depend on the relevant payment provider, bank, card scheme or wallet.
      </p>

      <h2>Customer Support, Complaints &amp; Transaction Enquiries</h2>
      <p>
        For suggestions, questions, complaints or reports relating to your Account, purchase, payment, delivery, redemption, refund request, unauthorised transaction, suspected fraud, misuse, illegal activity or use of Skyra Products, reach us through any of the channels below.
      </p>
      <SupportChannels />
      <p>
        You may report suspected illegal activity, fraud, misuse, unauthorised transactions, prohibited content or abuse of the Platform through the same channels. We will review reports, may request supporting information, and may take appropriate action, including suspending transactions, restricting Accounts, removing content, escalating to the relevant payment channel, service partner, publisher, authority or law-enforcement agency, or taking other remediation steps where required by applicable law or our internal compliance policies.
      </p>

      <h2>Intellectual Property Rights</h2>
      <p>
        The content and information on this Platform is protected by intellectual-property laws and owned by Skyra and/or by its suppliers, affiliates or licensors. Without Skyra&rsquo;s prior written permission, you may not copy, reproduce, publish, distribute, transmit, display, licence, sell, create derivative works from, or otherwise exploit the content and information of this Platform.
      </p>
      <p>
        All trademarks, product marks, trade names, logos and icons displayed on our Platform are registered or unregistered trademarks of Skyra and others. Nothing on our Platform should be construed as granting any licence or right to use any such trademark without the written permission of Skyra or the relevant third-party owner.
      </p>

      <h2>Disclaimer of Warranties</h2>
      <p>
        <strong>
          SKYRA DOES NOT GUARANTEE, REPRESENT OR WARRANT THAT YOUR USE OF THE SKYRA PRODUCTS OR PLATFORM WILL BE UNINTERRUPTED OR ERROR-FREE, AND YOU AGREE THAT FROM TIME TO TIME WE MAY REMOVE THE SKYRA PRODUCTS FOR INDEFINITE PERIODS OF TIME, OR CANCEL THE SKYRA PRODUCTS IN ACCORDANCE WITH THESE USER TERMS.
        </strong>
      </p>
      <p>
        Skyra relies on game publishers, service partners, payment channels and other third parties for product availability, fulfilment, redemption, payment processing and related support. To the fullest extent permitted by applicable law, Skyra is not responsible for issues caused solely by third-party systems, publisher outages, user error, incorrect user information or circumstances outside Skyra&rsquo;s reasonable control.
      </p>
      <p>
        Our Platform content is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. We do not make any guarantees, whether expressly or implicitly, regarding the merchantability of a product or suitability of Skyra Products for a specific purpose.
      </p>

      <h2>Limitation of Liability</h2>
      <p>
        <strong>
          TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, WE AND OUR AFFILIATES, PARTNERS AND LICENSORS SHALL NOT BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, PUNITIVE, CONSEQUENTIAL OR EXEMPLARY DAMAGES, INCLUDING DAMAGES FOR LOSS OF PROFITS, GOODWILL, USE, DATA OR OTHER INTANGIBLE LOSSES, ARISING OUT OF OR IN CONNECTION WITH (i) THE USE OR INABILITY TO USE THE SKYRA PRODUCTS AND/OR PLATFORM; (ii) ANY CHANGES MADE TO THE PLATFORM OR ANY TEMPORARY OR PERMANENT CESSATION OF THE PLATFORM; (iii) THE UNAUTHORISED ACCESS TO OR ALTERATION OF YOUR TRANSMISSIONS OR DATA; (iv) THE DELETION, CORRUPTION OR FAILURE TO STORE YOUR TRANSMISSIONS OR DATA ON OR THROUGH THE PLATFORM; (v) STATEMENTS OR CONDUCT OF ANY THIRD PARTY ON THE PLATFORM; OR (vi) ANY OTHER MATTER RELATING TO THE SKYRA PRODUCTS AND/OR PLATFORM.
        </strong>
      </p>
      <p>
        To the extent permitted by applicable law, in no event will the aggregate liability of Skyra and our affiliates, partners and licensors arising out of or in connection with these User Terms, whether in contract, tort (including negligence) or otherwise, exceed the amount of fees paid by you to Skyra in connection with your use of the Skyra Products and/or Platform during the three (3) months immediately preceding the event giving rise to the claim.
      </p>
      <p>
        Nothing in these User Terms excludes, restricts or limits any liability, warranty, guarantee, refund right, statutory remedy, consumer-protection right or other right that cannot lawfully be excluded under applicable law.
      </p>

      <h2>Termination</h2>
      <p>
        Skyra may at any time and without prior notice immediately terminate or suspend all or a portion of your Account and/or access to Skyra Products. Cause for such termination shall include:
      </p>
      <ol>
        <li>violations of these User Terms or any other policies referenced herein and/or posted on Skyra Products;</li>
        <li>a request by you to cancel or terminate your Account;</li>
        <li>a request or order from law enforcement, a judicial body or other government agency;</li>
        <li>where provision of Skyra Products to you is or may become unlawful;</li>
        <li>unexpected technical or security issues or problems;</li>
        <li>your participation in fraudulent or illegal activities; or</li>
        <li>failure to pay any fees owed by you in relation to Skyra Products.</li>
      </ol>
      <p>
        Any such termination or suspension shall be made by Skyra in its sole discretion, and Skyra will not be responsible to you or any third party for any damages that may result from such termination or suspension.
      </p>

      <h2>Governing Law</h2>
      <p>
        These User Terms shall be governed by and construed according to the laws of the Republic of Indonesia, without regard to its conflicts-of-law principles. You and Skyra agree to submit to the exclusive jurisdiction of the courts of Indonesia. Nothing in these User Terms limits any mandatory consumer-protection, privacy, data-protection or other statutory rights that cannot be excluded under applicable law.
      </p>

      <h2>Miscellaneous</h2>
      <p>
        Nothing in these User Terms is intended to create any joint venture, employment, partnership, agency, trust or fiduciary relationship between you and Skyra. Skyra may assign or transfer these User Terms, and any of its rights or obligations under them, to any successor, purchaser or affiliate, with or without notice to you, where permitted by applicable law. You may not assign or transfer these User Terms, or any of your rights or obligations under them, without Skyra&rsquo;s prior written approval.
      </p>
      <p>
        If any part of these User Terms is held by a court of competent jurisdiction to be invalid or unenforceable, the remaining provisions will remain in full force and effect. These User Terms were written in English; where a translated version is provided for convenience, the English version shall prevail to the extent of any inconsistency, except where a mandatory local law requires otherwise.
      </p>
    </LegalPage>
  );
}
