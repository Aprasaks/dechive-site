import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

const principles = [
  {
    number: "01",
    english: "CREATE",
    title: "AI does the heavy lifting",
    description:
      "We use AI to research, draft, and make the images and code that go into each piece.",
  },
  {
    number: "02",
    english: "VERIFY",
    title: "A person checks to the end",
    description:
      "We don't stop at a plausible answer. Sources, context, results, and limits are checked by a person.",
  },
  {
    number: "03",
    english: "ARCHIVE",
    title: "What we check stays findable",
    description:
      "Checked work is kept as a record, at a stable address, so it can be found and used again.",
  },
];

const steps = [
  {
    number: "01",
    title: "Draft",
    description: "AI drafts from official sources and first-hand material.",
  },
  {
    number: "02",
    title: "Check",
    description:
      "Claims are checked against their sources. What can't be confirmed is left out.",
  },
  {
    number: "03",
    title: "Approve",
    description: "Nothing is published until a person approves it.",
  },
  {
    number: "04",
    title: "Keep",
    description:
      "Published pieces keep their address. Corrections are made in place.",
  },
];

const archives = [
  {
    title: "AI Updates",
    description: "What changed in AI, and how to use it",
    href: "/ai-update",
  },
  {
    title: "Knowledge",
    description: "The concepts behind it, explained step by step",
    href: "/knowledge",
  },
];

export const metadata: Metadata = pageMetadata({
  title: "About | DECHIVE",
  description:
    "AI creates. Humans verify. DECHIVE records what changes in AI, how to use it, and the knowledge behind it, each piece checked by a person before it is published.",
  path: "/about",
});

function NumberedHeading({
  number,
  children,
}: {
  number: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-4">
      <span className="font-editorial text-sm opacity-50">{number}</span>
      <h2 className="font-editorial text-xl font-semibold sm:text-2xl">
        {children}
      </h2>
    </div>
  );
}

export default function AboutPage() {
  return (
    <main
      lang="en"
      className="mx-auto w-full max-w-[1440px] px-5 pt-4 pb-8 text-[var(--navy)] sm:px-7 lg:px-10 xl:px-12"
    >
      <section className="grid gap-7 border-b border-[color:rgb(9_41_68_/_18%)] py-7 lg:grid-cols-[minmax(0,0.58fr)_minmax(360px,0.42fr)] lg:items-stretch lg:gap-12 lg:py-9">
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-4 text-[11px] tracking-[0.12em]">
            <span className="font-bold text-[var(--terracotta)]">ABOUT</span>
            <span className="h-px w-5 bg-[var(--terracotta)]" />
            <span className="opacity-52">WHY DECHIVE</span>
          </div>

          <h1 className="font-editorial mt-5 text-[2.45rem] leading-[1.16] font-semibold tracking-[-0.05em] sm:text-5xl lg:text-[3.25rem]">
            AI creates.
            <br />
            Humans verify.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 opacity-68 sm:text-[15px]">
            DECHIVE is an independent publication by Dechive AI Center, based in
            Korea. We record what changes in AI, how to use it, and the
            knowledge behind it. AI helps make every piece; a person checks
            every piece before it is published.
          </p>
        </div>

        <div className="relative isolate flex min-h-[280px] items-center justify-center overflow-hidden border border-[color:rgb(9_41_68_/_14%)] bg-[color:rgb(255_255_255_/_18%)] px-7 py-9 sm:min-h-[310px]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_18%,rgb(185_79_44_/_9%),transparent_36%),linear-gradient(135deg,transparent_54%,rgb(9_41_68_/_5%))]" />
          <div className="relative w-full max-w-md">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div className="border-y border-[color:rgb(9_41_68_/_20%)] py-5 text-center">
                <p className="text-[10px] font-bold tracking-[0.22em] text-[var(--terracotta)]">
                  AI
                </p>
                <p className="font-editorial mt-2 text-2xl font-semibold">
                  Creates
                </p>
              </div>
              <span
                className="text-xl text-[var(--terracotta)]"
                aria-hidden="true"
              >
                →
              </span>
              <div className="border-y border-[color:rgb(9_41_68_/_20%)] py-5 text-center">
                <p className="text-[10px] font-bold tracking-[0.22em] text-[var(--terracotta)]">
                  HUMANS
                </p>
                <p className="font-editorial mt-2 text-2xl font-semibold">
                  Verify
                </p>
              </div>
            </div>
            <p className="font-editorial mt-7 text-center text-base leading-7 text-[var(--terracotta)]">
              From what can be made,
              <br />
              to what can be trusted.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-[color:rgb(9_41_68_/_14%)] py-6">
        <NumberedHeading number="01">What we hold to</NumberedHeading>
        <div className="mt-5 grid gap-3 sm:pl-9 md:grid-cols-3">
          {principles.map((principle) => (
            <article
              key={principle.number}
              className="border border-[color:rgb(9_41_68_/_11%)] bg-[color:rgb(255_255_255_/_14%)] p-5"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-editorial text-sm text-[var(--terracotta)]">
                  {principle.number}
                </span>
                <span className="text-[9px] font-bold tracking-[0.2em] opacity-42">
                  {principle.english}
                </span>
              </div>
              <h3 className="font-editorial mt-5 text-lg font-semibold">
                {principle.title}
              </h3>
              <p className="mt-2 text-xs leading-5 opacity-60">
                {principle.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-b border-[color:rgb(9_41_68_/_14%)] py-6">
        <NumberedHeading number="02">How a piece is made</NumberedHeading>
        <div className="mt-5 divide-y divide-[color:rgb(9_41_68_/_12%)] border-y border-[color:rgb(9_41_68_/_14%)] sm:ml-9 lg:grid lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {steps.map((step) => (
            <article key={step.number} className="px-4 py-5 lg:px-5">
              <span className="font-editorial text-sm text-[var(--terracotta)]">
                {step.number}
              </span>
              <h3 className="font-editorial mt-3 text-base font-semibold">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-5 opacity-58">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-b border-[color:rgb(9_41_68_/_14%)] py-6">
        <NumberedHeading number="03">What you will find</NumberedHeading>
        <div className="mt-5 grid gap-0 border-y border-[color:rgb(9_41_68_/_14%)] sm:ml-9 md:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-[color:rgb(9_41_68_/_12%)]">
          {archives.map((archive) => (
            <Link
              key={archive.title}
              href={archive.href}
              className="group border-b border-[color:rgb(9_41_68_/_12%)] px-4 py-5 transition-colors hover:bg-[color:rgb(255_255_255_/_22%)] xl:border-b-0 xl:px-5 md:[&:nth-last-child(-n+2)]:border-b-0"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-editorial text-base font-semibold">
                  {archive.title}
                </h3>
                <span
                  className="text-[var(--terracotta)] transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-4 opacity-56">
                {archive.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-[var(--terracotta)]">
            A NOTE ON LANGUAGE
          </p>
          <h2 className="font-editorial mt-3 text-2xl leading-snug font-semibold sm:text-3xl">
            Most pieces are in Korean for now.
          </h2>
          <p className="mt-3 max-w-2xl text-xs leading-6 opacity-62 sm:text-[13px]">
            New pieces are written in English, and older ones are being
            translated one by one at the same address. Questions or corrections:{" "}
            <Link href="/contact" className="underline underline-offset-2">
              contact us
            </Link>
            .
          </p>
        </div>
        <Link
          href="/knowledge"
          className="inline-flex h-10 w-fit items-center border border-[var(--terracotta)] px-5 text-xs font-semibold text-[var(--terracotta)] transition-colors hover:bg-[var(--terracotta)] hover:text-[#fffaf2]"
        >
          Browse Knowledge →
        </Link>
      </section>
    </main>
  );
}
