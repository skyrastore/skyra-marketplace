import { Suspense } from "react";
import { LegalPage, SupportChannels } from "@/components/legal-page";

export const metadata = {
  title: "Website Terms and Conditions · Skyra Store",
  description: "The terms that govern your use of the Skyra Store website.",
};

// Suspense wrapper: SiteNav inside LegalPage reads useSearchParams, which
// Next 15 refuses to statically prerender without a boundary.
export default function TermsPage() {
  return (
    <Suspense fallback={null}>
      <TermsContent />
    </Suspense>
  );
}

function TermsContent() {
  return (
    <LegalPage title="Website Terms and Conditions" updated="2026-11-30">
      <p>
        <strong>IT IS IMPORTANT THAT YOU READ CAREFULLY AND UNDERSTAND THE FOLLOWING TERMS AND CONDITIONS.</strong>
      </p>
      <p>
        These Website Terms and Conditions (&ldquo;Website Terms&rdquo;) form a legally binding agreement between you, whether personally or on behalf of an entity (&ldquo;you&rdquo;), and Skyra Store (&ldquo;Skyra&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; or &ldquo;our&rdquo;), concerning your access to and use of the website located at <a href="https://skyra.id">skyra.id</a>, together with any related subdomain, mobile view, web portal or media channel operated by Skyra from time to time (collectively, the &ldquo;Platform&rdquo;).
      </p>
      <p>
        By accessing or using the Platform, you confirm that you have read, understood and agree to be bound by all of these Website Terms, together with our <a href="/user-terms">User Terms &amp; Conditions</a> and <a href="/privacy">Privacy Policy</a>. If you do not agree, please do not access or use the Platform.
      </p>
      <p>
        For the purposes of these Website Terms, &ldquo;Skyra Products&rdquo; means the digital game top-ups, in-game vouchers, platform vouchers, subscription top-ups and other digital goods or digital services made available on the Platform from time to time. The purchase and redemption of Skyra Products are also governed by our User Terms &amp; Conditions and any product-specific terms made available at the point of purchase.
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
        Any new features, upgrades, variations or new packages added to the Platform shall also be subject to these Website Terms. Skyra reserves the right to vary, modify, delete, update or suspend these Website Terms, or any part of them, without prior notice, to the extent permitted by applicable law. It is your responsibility to review these Website Terms periodically. Your continued use of the Platform after any revised Website Terms are posted constitutes your acceptance of them.
      </p>

      <h2>General Requirements for Use of the Platform</h2>

      <h3>Age</h3>
      <p>
        The Platform is intended for users who are at least 18 years of age, or the equivalent minimum age in your jurisdiction, unless you access or use the Platform with the consent and supervision of your parent or legal guardian.
      </p>
      <p>
        You must not access or use the Platform if you are barred from receiving it under the laws of any applicable jurisdiction, including the country in which you reside or from which you use the Platform.
      </p>

      <h3>Account</h3>
      <p>
        When you access our Platform, you may be required to register an account (&ldquo;Account&rdquo;). By registering for an Account or by using our Platform in any capacity, you represent that you are at least 18 years old (or the equivalent minimum age in your jurisdiction) and that you understand and agree to these Website Terms. If you are under 18, you represent that your parent or legal guardian has reviewed and agreed to these Website Terms.
      </p>
      <p>
        You agree to provide accurate information when registering for or updating an Account and to keep it up to date at all times. You must not allow anyone else to use your Account. If you have reason to believe that your Account is no longer secure, you must immediately notify us at <a href="mailto:support@skyra.id">support@skyra.id</a>. Skyra may require additional verification, password reset, session revocation or other security measures where we reasonably believe this is necessary to protect your Account, the Platform, other users or Skyra.
      </p>
      <p>
        You are responsible for all activities that occur in your Account, whether or not you know about them, except to the extent caused by Skyra&rsquo;s fault or where otherwise required by applicable law.
      </p>

      <h3>Restrictions</h3>
      <p>When you access or use our Platform, you agree not to:</p>
      <ul>
        <li>upload or transmit viruses, trojan horses or other material that interferes with any party&rsquo;s uninterrupted use of the Platform or that modifies, impairs, disrupts or interferes with the operation of the Platform;</li>
        <li>modify, make derivative works of, disassemble, decrypt, reverse compile or reverse engineer any part of the Platform;</li>
        <li>use the Platform to upload, submit, transmit, post or otherwise make available any content that is unlawful, obscene, defamatory, abusive, harmful, pornographic, hateful, racially or ethnically offensive, threatening, harassing or otherwise objectionable;</li>
        <li>access, tamper with or use other users&rsquo; Accounts;</li>
        <li>probe, scan or test the vulnerability of the Platform, breach any security or authentication measures, or circumvent any technological measures that protect the Platform;</li>
        <li>use the Platform or Skyra Products for fraud, money laundering, sanctions evasion, account takeover, credential stuffing, bot activity, scraping, chargeback abuse, unauthorised resale, or any activity that may expose Skyra, its users, suppliers or payment partners to legal, reputational, financial or security risk.</li>
      </ul>
      <p>
        Security research, vulnerability testing, penetration testing, scanning, probing or similar activity is not authorised unless conducted with Skyra&rsquo;s prior written permission.
      </p>
      <p>
        You acknowledge that we have the right to monitor your access to and use of the Platform to ensure your compliance with these Website Terms, or to comply with applicable law or the order of a court or governmental body. However, we do not undertake to do so and you remain responsible for your own actions in accessing and using the Platform.
      </p>

      <h2>Intellectual Property Rights</h2>
      <p>
        If you submit feedback, reviews, comments, support communications, images or other materials to Skyra, you grant Skyra a worldwide, royalty-free, non-exclusive licence to use such materials for operating, improving, supporting, protecting and promoting the Platform and Skyra Products, subject to applicable privacy and data protection laws.
      </p>
      <p>
        Unless otherwise indicated, the Platform is our proprietary property and all source code, databases, functionality, software, website designs, audio, video, text, photographs and graphics on the Platform (collectively, the &ldquo;Content&rdquo;), together with the trademarks, service marks and logos (the &ldquo;Marks&rdquo;), are owned or controlled by us or licensed to us, and are protected by copyright, trademark and other intellectual-property laws. Game publisher names, product names and logos displayed on the Platform remain the property of their respective owners and are used for identification purposes only.
      </p>
      <p>
        Provided that you are eligible to use the Platform, you are granted a limited licence to access and use the Platform for your personal, non-commercial use. We reserve all rights not expressly granted to you in these Website Terms.
      </p>

      <h2>Links to Third-Party Websites</h2>
      <p>
        The Platform may contain, or you may be sent via the Platform, links to other websites (&ldquo;Third-Party Websites&rdquo;) and third-party content. Such Third-Party Websites and content are not investigated, monitored or checked for accuracy, appropriateness or completeness by us, and we are not responsible for them.
      </p>
      <p>
        If you decide to leave the Platform and access any Third-Party Website, or to use or install any Third-Party Content, you do so at your own risk, and you should be aware that these Website Terms no longer govern. You should review the applicable terms and policies, including privacy and data-gathering practices, of any Third-Party Website you navigate to from the Platform.
      </p>

      <h2>Disclaimer</h2>
      <p>
        <strong>
          THE PLATFORM AND ANY SKYRA PRODUCTS ARE PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; BASIS. TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, WE DISCLAIM ALL WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING IMPLIED WARRANTIES OF TITLE, MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT AND FREEDOM FROM COMPUTER VIRUSES.
        </strong>
      </p>
      <p>
        Without limiting the above, we make no representations or warranties that (i) the Skyra Products will meet your requirements; (ii) your use of the Platform will be timely, uninterrupted, secure or error-free; (iii) the content and information on the Platform are accurate, secure, complete or otherwise free from errors; or (iv) any defects in the Platform will be corrected.
      </p>
      <p>
        You acknowledge that information and materials on the Platform may contain inaccuracies or errors, and your use of any information, material or Skyra Product is entirely at your own discretion and risk, except to the extent caused by Skyra&rsquo;s fault or where otherwise required by applicable law.
      </p>

      <h2>Indemnification</h2>
      <p>
        You agree to indemnify, defend and hold Skyra and its officers, directors, employees, agents, licensors, representatives, partners and third-party providers harmless from and against any and all claims, demands, losses, expenses, damages and costs, including reasonable attorneys&rsquo; fees, arising from: (i) your access to or use of the Platform and/or Skyra Products; (ii) your violation of these Website Terms; (iii) your violation of any applicable law or regulation; (iv) your violation of any rights of another person or entity; or (v) any misuse of your Account, except to the extent caused by Skyra&rsquo;s fault or where otherwise prohibited by applicable law.
      </p>

      <h2>Governing Law &amp; Jurisdiction</h2>
      <p>
        These Website Terms and your use of the Platform shall be governed by and construed in accordance with the laws of the Republic of Indonesia, without regard to its conflicts-of-law principles. You and Skyra agree to submit to the exclusive jurisdiction of the courts of Indonesia for any dispute arising out of or in connection with these Website Terms, the Platform or any Skyra Products.
      </p>
      <p>
        Nothing in these Website Terms limits any mandatory consumer-protection, privacy, data-protection or other statutory rights that cannot be excluded under applicable law.
      </p>

      <h2>Customer Support</h2>
      <p>
        For questions about these Website Terms, reach us through any of the channels below.
      </p>
      <SupportChannels />
    </LegalPage>
  );
}
