import type { Metadata } from "next";

import Link from "next/link";

import { LegalDocument } from "@/components/legal-document";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms | DECHIVE",
  description: "The basic terms for using the DECHIVE website and its content.",
  path: "/terms",
});

const sections = [
  {
    id: "agreement",
    number: "01",
    title: "Applying these terms",
    content: (
      <>
        <p>
          These Terms of Use set the conditions for using the DECHIVE website
          and the AI Updates, Knowledge pieces, and other information published
          on it. By using the site, you agree to these terms and to the Privacy
          Policy.
        </p>
        <p>
          Where specific content or a feature shows its own conditions, those
          conditions apply together with these terms, and take priority where
          the two conflict.
        </p>
      </>
    ),
  },
  {
    id: "service",
    number: "02",
    title: "What the service is",
    content: (
      <>
        <p>
          DECHIVE publishes educational and informational content about AI,
          data, technology, and making things. The content is general
          information to help you understand and decide; it does not replace
          legal, medical, tax, investment, or other professional advice.
        </p>
        <p>
          AI tools may be used to make some content, but our editorial principle
          is that a person reviews every piece before it is published. Even so,
          we cannot guarantee that information is complete, accurate, or current
          in every situation.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    number: "03",
    title: "Allowed and prohibited use",
    content: (
      <>
        <p>
          You may use the site for personal learning, non-commercial research,
          and fair quotation. When you quote, clearly credit DECHIVE and link to
          the original piece.
        </p>
        <p>
          You may not disrupt the service, bypass security, spread malicious
          code, access the site with excessive automation, copy or resell
          content without permission, infringe others&apos; rights, spread false
          information, or use the site in any way that breaks the law.
        </p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    number: "04",
    title: "Content and intellectual property",
    content: (
      <>
        <p>
          Unless stated otherwise, rights to the text, editorial structure,
          graphics, logos, and materials made by DECHIVE belong to DECHIVE or
          the rightful owner.
        </p>
        <p>
          Copying, modifying, distributing, selling, or compiling the content
          into a database, or collecting it in bulk as AI training data, beyond
          what the law allows requires prior permission. Rights to third-party
          material belong to their owners.
        </p>
      </>
    ),
  },
  {
    id: "external-services",
    number: "05",
    title: "Outside links",
    content: (
      <>
        <p>
          The site may link to official announcements, source material, and
          other outside services. The content, privacy practices, prices,
          payments, refunds, and terms of those sites are set by their
          operators.
        </p>
        <p>
          DECHIVE is not a party to any transaction on an outside site, and
          issues arising from using outside links are governed by that
          operator&apos;s policies and applicable law.
        </p>
      </>
    ),
  },
  {
    id: "advertising",
    number: "06",
    title: "Advertising and sponsored content",
    content: (
      <>
        <p>
          DECHIVE may show third-party ads, including Google AdSense, to run the
          service. Ads are kept recognizable as ads and separate from the
          content. Details on personalized ads and cookies are in the Privacy
          Policy.
        </p>
        <p>
          Sponsored content, or content where we have a financial interest, is
          clearly labelled so you know about that relationship. Advertisers and
          providers are responsible for their own claims, products, and
          services.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    number: "07",
    title: "Changes to the service and restrictions",
    content: (
      <>
        <p>
          DECHIVE may add, edit, or remove content, and may change or stop all
          or part of the site. Where possible we announce important changes in
          advance; for security or urgent operational reasons we may announce
          them afterwards.
        </p>
        <p>
          If a user breaks these terms or the law in a way that may harm the
          service or others, we may restrict that access or take other necessary
          protective steps.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer",
    number: "08",
    title: "Limits of responsibility",
    content: (
      <>
        <p>
          You are responsible for reviewing the content and judging how it
          applies to your situation. Except in cases of intent or gross
          negligence, and to the extent the law allows, DECHIVE is not liable
          for indirect or incidental damages arising from the use of free
          information or from links to outside services.
        </p>
        <p>
          This section does not limit consumer rights, or DECHIVE&apos;s
          liability, that cannot be excluded or limited under applicable law.
        </p>
      </>
    ),
  },
  {
    id: "changes-and-law",
    number: "09",
    title: "Changes and governing law",
    content: (
      <>
        <p>
          These terms may change when the service or the law changes. Important
          changes are announced on the site before they take effect, and
          continuing to use the site after the effective date means the updated
          terms apply.
        </p>
        <p>
          These terms are governed by the laws of the Republic of Korea.
          Disputes are first resolved by discussion between the parties; if that
          fails, they are handled by the court with jurisdiction under
          applicable law. Questions about these terms can be sent through the{" "}
          <Link href="/contact">Contact</Link> page.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      eyebrow="TERMS"
      title="Terms of Use"
      description="The basic rules for publishing DECHIVE's content in a trustworthy way, and for using it."
      effectiveDate="2026.12.20"
      sections={sections}
      relatedLinks={[
        { label: "Privacy Policy", href: "/privacy" },
        {
          label: "Google Publisher Policies",
          href: "https://support.google.com/publisherpolicies/",
          external: true,
        },
      ]}
    />
  );
}
