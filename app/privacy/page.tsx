import { Suspense } from "react";
import { LegalPage, SupportChannels } from "@/components/legal-page";

export const metadata = {
  title: "Privacy Policy · Skyra Store",
  description: "How Skyra Store collects, uses and protects your personal information.",
};

// Suspense wrapper: SiteNav inside LegalPage reads useSearchParams, which
// Next 15 refuses to statically prerender without a boundary.
export default function PrivacyPage() {
  return (
    <Suspense fallback={null}>
      <PrivacyContent />
    </Suspense>
  );
}

function PrivacyContent() {
  return (
    <LegalPage title="Privacy Policy" updated="2026-11-30">
      <h2>Introduction</h2>
      <p>
        At Skyra Store, we are committed to protecting your Personal Information when you access or use our website, products and services. We recognise that when you provide us with information about yourself, you trust us to handle it responsibly and in accordance with applicable data-protection and privacy laws.
      </p>
      <p>
        This Privacy Policy explains how Skyra collects, uses, discloses, stores, transfers and protects your Personal Information when you access or use <a href="https://skyra.id">skyra.id</a> and any related mobile view, web portal, products, services or other platform made available by Skyra from time to time (collectively, the &ldquo;Platform&rdquo;).
      </p>
      <p>
        For the purposes of this Privacy Policy, &ldquo;Personal Information&rdquo; means any information that identifies, relates to, describes or can reasonably be associated with an identified or identifiable individual, including personal data under applicable data-protection laws.
      </p>

      <h2>Who We Are</h2>
      <p>
        Skyra Store is a digital-content store focused on game top-ups, in-game and platform vouchers, subscription top-ups and related services for gamers in Indonesia. Our mission is to offer a simple, affordable and reliable purchase experience for every player.
      </p>
      <p>
        Skyra is the data controller for the Personal Information processed in connection with your use of the Platform. Where a third-party payment service provider, game publisher or service partner processes Personal Information on our behalf, that party acts as a processor or service provider.
      </p>

      <h2>Personal Information We Collect</h2>
      <p>
        When you access, sign up for or use the Platform, we may collect the following Personal Information from you:
      </p>
      <ul>
        <li>Full name</li>
        <li>Email address</li>
        <li>Username</li>
        <li>Phone number (including WhatsApp)</li>
        <li>Date of birth (where relevant)</li>
        <li>IP address and device identifiers</li>
        <li>In-game account identifiers, such as game ID and server ID, that you enter at checkout to receive your order</li>
        <li>Transaction details, order history and billing descriptors</li>
        <li>Payment-related information, such as payment method, payment channel, transaction details, payment status, masked card details and payment identifiers required to process the transaction. Full credit or debit card numbers and card expiry details may be collected and processed directly by the relevant payment channel or payment service provider, where applicable.</li>
        <li>Customer-support records and correspondence</li>
        <li>Cookie identifiers, login records, authentication logs and marketing preferences</li>
      </ul>

      <h2>How We Use Your Personal Information</h2>
      <p>Depending on your use of our Platform, we use your Personal Information for a number of purposes, including:</p>
      <ul>
        <li>to provide our services and online content, communicate information about them, and handle your requests and enquiries;</li>
        <li>to process your purchase and deliver digital products such as game top-ups, vouchers and subscriptions to the account you select;</li>
        <li>to manage payments through our payment partners;</li>
        <li>to personalise your experience and provide you with better ways of accessing information from our Platform;</li>
        <li>for service administration, which means that we may contact you for reasons related to the service, activity or online content you have signed up for;</li>
        <li>to use IP addresses and device identifiers to identify the approximate location of users, block disruptive use, measure visits from different regions, and tailor the Platform;</li>
        <li>for analysis and research so that we may improve the services we offer;</li>
        <li>for fraud detection — if we identify suspicious activity, account compromise, security risks, unauthorised access, fraud indicators or a Personal Information incident, we may take protective measures such as requiring re-authentication, resetting credentials, revoking sessions, restricting transactions, suspending access or contacting you by email, in-platform notice, SMS, push notification or telephone.</li>
      </ul>
      <p>
        You do not have to provide all Personal Information requested by Skyra. However, if you choose not to provide Personal Information that is necessary for us to provide the Platform, process your transaction, deliver Skyra Products, comply with legal requirements or respond to your request, we may not be able to provide the relevant services.
      </p>
      <p>
        Where we rely on your consent to process Personal Information for specific purposes, you have the right to withdraw consent at any time, without affecting the lawfulness of any processing carried out before your withdrawal.
      </p>

      <h2>Marketing Communications</h2>
      <p>
        We may process your Personal Information for marketing purposes to keep you up to date with the latest products, promotions and features. You may receive marketing communications from us if you have signed up to receive our newsletters, purchased products from us, or registered for any promotions we offer, and in each case you have not opted out of receiving those communications.
      </p>
      <p>
        If you no longer want to receive marketing communications from us, you can contact us at any time using the details below or by following the unsubscribe link in any marketing communication. If you opt out of marketing, we may still process your Personal Information to fulfil contracts with you and in accordance with our legal, accounting and regulatory obligations — for example, order confirmations, delivery notifications and security notices.
      </p>

      <h2>How We Share Your Personal Information</h2>
      <p>
        <strong>Skyra does not sell your Personal Information.</strong> We may share Personal Information where necessary to provide the Platform, process your purchase, deliver Skyra Products and operate our business. Recipients may include:
      </p>
      <ul>
        <li>game publishers and service partners that fulfil your order (we share only the identifiers needed to credit your purchase — typically game ID, server ID and product code);</li>
        <li>licensed payment service providers that process your payment;</li>
        <li>cloud-hosting, database-storage, email, analytics and customer-support service providers that operate parts of the Platform on our behalf under contractual confidentiality and security obligations;</li>
        <li>professional advisers, auditors and fraud-prevention providers;</li>
        <li>regulators, government authorities, law-enforcement agencies, courts or other competent authorities where required or permitted by applicable law, regulation, legal process, court order or regulatory requirement.</li>
      </ul>
      <p>
        If Skyra is involved in a merger, acquisition, restructuring, asset sale, business transfer or other corporate transaction, we may transfer Personal Information to the relevant successor or purchaser, subject to appropriate confidentiality and data-protection safeguards.
      </p>
      <p>
        We may use cookies, pixels, tags, SDKs and similar technologies provided by third-party analytics or advertising partners to collect limited technical and usage information, such as cookie identifiers, device identifiers, browser information, IP address, pages viewed, access times and interactions with the Platform. This information is used for analytics, service improvement, fraud prevention and security purposes. Where required by applicable law, we will obtain your consent before using non-essential cookies.
      </p>
      <p>
        We do not share your account information, purchase details, contact details, identity information or transaction records with advertising networks for their own independent use.
      </p>

      <h2>Where We Process Your Personal Information</h2>
      <p>
        Your Personal Information is primarily processed on servers located in Indonesia and, for certain cloud-hosting and analytics providers, Singapore. In limited circumstances your Personal Information may be transferred to, stored in or accessed from other countries — for example, where a game publisher, payment partner or service provider operates in a different jurisdiction. Where required, Skyra will take appropriate steps to ensure that such transfers are carried out in accordance with applicable data-protection laws.
      </p>

      <h2>How Long We Store Your Personal Information</h2>
      <p>
        We only retain Personal Information for the duration necessary to fulfil the purposes for which it was collected and until it is no longer necessary for any other legal or business purpose — including service delivery, legal compliance, dispute handling, security, fraud prevention, audit, accounting and tax. Thereafter, we dispose of your Personal Information in a manner that prevents further access or processing, including by deletion or irreversible anonymisation.
      </p>

      <h2>How We Protect Your Personal Information</h2>
      <p>
        Skyra makes reasonable efforts to safeguard your Personal Information against loss, misuse, modification, unauthorised or accidental access or disclosure, alteration or destruction. No data transmission or storage over the Internet can be guaranteed as totally secure; nonetheless, we have adopted administrative, organisational, technical and physical security measures to protect your Personal Information, including:
      </p>
      <ol>
        <li>limiting Personal Information access to authorised personnel;</li>
        <li>implementing technical solutions to ensure information security, including encryption in transit;</li>
        <li>continuous monitoring and review of Personal Information protection measures;</li>
        <li>other security measures as may be required by applicable laws and regulations.</li>
      </ol>
      <p>
        If we identify suspicious activity, account compromise, security risk, unauthorised access, fraud indicators or a Personal Information incident, we may take protective actions such as requiring re-authentication, resetting credentials, revoking sessions, restricting transactions, suspending access, preserving relevant records, or contacting you through email, in-platform notice, SMS, push notification or telephone. Where required by applicable law, we will notify affected individuals and regulators of eligible Personal Information breaches.
      </p>

      <h2>Login Credentials</h2>
      <p>
        For a limited number of services where fulfilment requires temporary account access (for example, in-app voucher redemption that cannot be delivered via a standard top-up API), you may choose to provide login credentials such as an email address, password or one-time verification code at checkout. We treat these credentials with the following safeguards:
      </p>
      <ul>
        <li><strong>Purpose:</strong> Credentials are used solely to process and complete the specific order for which they were provided. We do not browse, modify or transact on your account beyond the scope of your order.</li>
        <li><strong>Storage:</strong> Credentials are stored encrypted at rest and transmitted only over TLS. Access is limited to the operations personnel assigned to fulfil your order.</li>
        <li><strong>Retention:</strong> Credentials are deleted from our systems once the order is marked complete or refunded, whichever comes first.</li>
        <li><strong>Our recommendation:</strong> We strongly recommend changing your password after an order that required credentials is completed. Where the service supports multi-factor authentication, enable it.</li>
        <li><strong>Legal basis:</strong> This processing is carried out on the basis of contract performance under applicable data-protection laws, including Law No. 27 of 2022 on Personal Data Protection (UU 27/2022 PDP).</li>
      </ul>
      <p>
        You may refuse to provide credentials, in which case we will not be able to fulfil orders that require them; standard top-up products using a public account identifier are unaffected.
      </p>

      <h2>Use of Cookies</h2>
      <p>
        &ldquo;Cookies&rdquo; are a feature on your internet browser that store small amounts of data on your device when you visit a website. They allow us to recognise a particular device or browser so we can personalise content and make our services more useful to you. Cookies do not tell us who you are unless you give us personally identifiable information.
      </p>
      <p>
        Cookies on skyra.id are used for various purposes, including keeping you signed in, remembering your preferences, enabling site functionality and analysing usage. You can manage and delete cookies through your browser settings. Please note that disabling certain cookies may affect the functionality, availability or performance of the Platform.
      </p>
      <p>
        We also allow trusted third parties (such as our analytics providers) to collect statistical information relating to your Platform use and online activities. Such statistical information may not directly identify you, but may be treated as Personal Information under applicable law.
      </p>

      <h2>Your Rights</h2>
      <p>
        Depending on your jurisdiction, you may have the following rights in relation to your Personal Information. Skyra will work to uphold them:
      </p>
      <ul>
        <li><strong>Right to access</strong> — to receive a copy of the Personal Information we hold about you and details about how we are processing it;</li>
        <li><strong>Right to correct</strong> — to have any inaccuracies in your Personal Information corrected;</li>
        <li><strong>Right to erase</strong> — to have your Personal Information erased, subject to our legal retention obligations;</li>
        <li><strong>Right to restrict use</strong> — to ask us to limit the way in which we use your Personal Information;</li>
        <li><strong>Right to data portability</strong> — to receive your Personal Information in a structured, commonly used and machine-readable format;</li>
        <li><strong>Right to object</strong> — to object to our use of your Personal Information, including where we rely on legitimate interests;</li>
        <li><strong>Right to withdraw consent</strong> — where we rely on your consent, you may withdraw it at any time.</li>
      </ul>
      <p>
        To exercise your privacy rights, please contact us using the details in the &ldquo;Contact Information&rdquo; section below. We may need to verify your identity before processing certain requests. We may refuse, limit or charge a reasonable fee for requests that are manifestly unfounded, excessive, fraudulent or legally restricted.
      </p>
      <p>
        Please note that if your Personal Information is removed or you withdraw your consent, we may not be able to continue providing Skyra services to you or process the transactions you wish to make on the Platform.
      </p>

      <h3>Children&rsquo;s Privacy</h3>
      <p>
        The Platform is not directed to children under 13 years of age. Skyra does not knowingly collect Personal Information from children under 13 without verifiable parental consent, where such consent is required by applicable law. If you believe that a child under 13 has provided Personal Information to Skyra without required parental consent, please contact us using the details in the &ldquo;Contact Information&rdquo; section below.
      </p>

      <h2>External Links</h2>
      <p>
        The Platform may contain links to third-party websites, applications, platforms, payment channels, publisher platforms or other external services that are not operated or controlled by Skyra. This Privacy Policy does not apply to the privacy practices of those third parties. We encourage you to review the applicable privacy policy and terms of any third-party service before providing any Personal Information. Skyra is not responsible for the content or privacy practices of third-party services.
      </p>

      <h2>Customer Support</h2>
      <p>
        For any questions, concerns or requests to exercise your rights under this Privacy Policy, reach us through any of the channels below.
      </p>
      <SupportChannels />

      <h2>Changes to This Privacy Policy</h2>
      <p>
        This Privacy Policy was last updated on 30 November 2026. We may change our products and policies, and we may need to update this Privacy Policy to accurately reflect them. Unless otherwise required by law, we will notify you before we make material changes and give you an opportunity to review them before they take effect. If you continue to use the Platform after the update, you will be bound by the updated Privacy Policy. If you do not want to agree, you can delete your account.
      </p>
    </LegalPage>
  );
}
