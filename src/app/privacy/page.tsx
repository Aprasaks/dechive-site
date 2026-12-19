import type { Metadata } from "next";

import Link from "next/link";

import { LegalDocument } from "@/components/legal-document";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | DECHIVE",
  description:
    "How DECHIVE handles information, cookies, analytics, and Google AdSense advertising data.",
  path: "/privacy",
});

const sections = [
  {
    id: "scope",
    number: "01",
    title: "Scope and principles",
    content: (
      <>
        <p>
          This Privacy Policy applies to information processed on the DECHIVE
          website (dechive.dev). DECHIVE processes information only as far as
          needed to run the site. Once the purpose is met, information is
          deleted or anonymized according to applicable law or the retention
          rules of the service provider involved.
        </p>
        <p>
          The site has no sign-up, comments, or on-site payments, and does not
          ask you to enter your name or contact details. If such features are
          added, this policy will be updated with what is collected and why
          before they go live.
        </p>
      </>
    ),
  },
  {
    id: "automatically-collected-data",
    number: "02",
    title: "Information processed automatically",
    content: (
      <>
        <p>
          When you visit, technical information such as your IP address, browser
          and device details, operating system, time of access, pages visited,
          and error records may be processed automatically through our hosting
          provider&apos;s server logs.
        </p>
        <p>
          This information may be used to keep the site running reliably,
          prevent security incidents, analyze errors, and understand how the
          site is used. DECHIVE does not use it to build personal profiles.
        </p>
        <p>
          Visits are counted with Vercel Web Analytics. It does not use cookies,
          and shows information such as pages visited, referrers, country, and
          device type only as statistics that do not identify individuals.
        </p>
        <p>
          For more detailed usage figures we also use Google Analytics 4 from
          Google LLC. Google Analytics uses cookies to collect information such
          as pages visited, time on page, device and browser type, and
          approximate location, and this information may be processed on
          Google&apos;s servers outside Korea. DECHIVE looks only at the
          aggregated statistics and does not identify individuals. If you prefer
          not to be counted, block cookies in your browser or install the{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Analytics opt-out browser add-on
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "cookies-and-ads",
    number: "03",
    title: "Cookies and Google AdSense",
    content: (
      <>
        <p>
          When DECHIVE shows ads through Google AdSense, third-party vendors,
          including Google, may use cookies to serve ads based on your previous
          visits to DECHIVE or other websites. Google&apos;s advertising cookies
          enable Google and its partners to serve personalized or contextual ads
          based on your visits.
        </p>
        <p>
          When you visit a page that uses Google services, the page URL, your IP
          address, and browser and device information may be sent to Google.
          Google may set or read cookies to serve ads, measure ad performance,
          prevent fraud, and personalize ads according to your settings.
        </p>
      </>
    ),
  },
  {
    id: "ad-controls",
    number: "04",
    title: "Personalized ads and your choices",
    content: (
      <>
        <p>
          You can check or turn off personalized ads in Google&apos;s Ads
          Settings. You can also delete or block cookies in your browser, and
          opt out of some third-party vendors&apos; use of cookies for
          personalized advertising at aboutads.info.
        </p>
        <p>
          If you limit cookies, the site&apos;s content still works, but the
          relevance or measurement of some ads may change. Contextual ads may
          still appear after you turn off personalized ads.
        </p>
      </>
    ),
  },
  {
    id: "consent",
    number: "05",
    title: "Regional consent and ad vendors",
    content: (
      <>
        <p>
          Where the law requires consent for ads shown to users in the European
          Economic Area, the United Kingdom, and Switzerland, DECHIVE uses a
          Google-certified consent management platform to give you choices about
          the use of cookies or local storage and about the collection, sharing,
          and use of personal data for ad personalization.
        </p>
        <p>
          Depending on AdSense settings, ad technology providers other than
          Google may take part. The providers actually used and their purposes
          can be checked on the consent screen or in the linked vendor
          information.
        </p>
      </>
    ),
  },
  {
    id: "third-parties",
    number: "06",
    title: "Outside services",
    content: (
      <>
        <p>
          DECHIVE may use hosting, content delivery, analytics, and advertising
          services to run the site. These providers process information under
          their own privacy policies and legal bases, and data may be
          transferred across borders.
        </p>
        <p>
          When you follow a link to another website, that website&apos;s
          policies apply. DECHIVE does not collect or keep any sign-up,
          purchase, payment, or delivery information you give to outside sites.
        </p>
      </>
    ),
  },
  {
    id: "retention-and-security",
    number: "07",
    title: "Retention and security",
    content: (
      <>
        <p>
          Information DECHIVE holds directly is kept only as long as its purpose
          requires. How long logs and identifiers created by hosting, analytics,
          and advertising providers are kept follows each provider&apos;s policy
          and applicable law.
        </p>
        <p>
          We apply reasonable technical and administrative safeguards, but no
          transmission over the internet or electronic storage can be guaranteed
          to be completely secure.
        </p>
      </>
    ),
  },
  {
    id: "children",
    number: "08",
    title: "Children's information",
    content: (
      <p>
        DECHIVE does not knowingly collect personal information from children
        under 14. If we learn that such information has been collected, we will
        take the steps required by law.
      </p>
    ),
  },
  {
    id: "changes-and-contact",
    number: "09",
    title: "Changes and contact",
    content: (
      <>
        <p>
          This policy may change when the service, the law, or advertising
          policies change. Important changes are announced on the site before
          they take effect, and the effective date at the top of this page is
          updated.
        </p>
        <p>
          Questions about your information and requests to exercise your rights
          can be sent through the <Link href="/contact">Contact</Link> page.
          Requests are handled under applicable law, to the extent identity
          verification is needed.
        </p>
        <p>
          Operator: Dechive AI Center (Business Registration No. 170-09-03667) ·
          Privacy officer: <span lang="ko">윤강혁</span>
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      eyebrow="PRIVACY"
      title="Privacy Policy"
      description="DECHIVE handles your information only as far as needed, and explains plainly how cookies and advertising data are used."
      effectiveDate="2026.12.20"
      sections={sections}
      relatedLinks={[
        {
          label: "Google Ads Settings",
          href: "https://adssettings.google.com/",
          external: true,
        },
        {
          label: "How Google uses data from partner sites",
          href: "https://policies.google.com/technologies/partner-sites",
          external: true,
        },
        {
          label: "Opt out of personalized ads",
          href: "https://www.aboutads.info/choices/",
          external: true,
        },
      ]}
    />
  );
}
