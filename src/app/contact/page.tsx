import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

const inquiryTypes = [
  {
    number: "01",
    english: "CORRECTIONS",
    title: "Something is wrong",
    description:
      "A fact, a date, a broken step, or an outdated screenshot. We check it against the source and fix the piece in place.",
  },
  {
    number: "02",
    english: "QUESTIONS & WORK",
    title: "A question or a project",
    description:
      "A question about a piece, a topic you want covered, or work on AI tools and workflows for your team.",
  },
];

const contactDetails = [
  {
    label: "EMAIL",
    value: "heavenis0113@gmail.com",
    href: "mailto:heavenis0113@gmail.com",
    action: "Send an email",
  },
  {
    label: "PHONE",
    value: "+82 10 4284 4356",
    href: "tel:+821042844356",
    action: "Call (Korea, KST)",
  },
];

export const metadata: Metadata = pageMetadata({
  title: "Contact | DECHIVE",
  description:
    "Contact DECHIVE for corrections, questions about a piece, or work on AI tools and workflows.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main
      lang="en"
      className="mx-auto w-full max-w-[1440px] px-5 pt-4 pb-8 text-[var(--navy)] sm:px-7 lg:px-10 xl:px-12"
    >
      <section className="grid gap-8 border-b border-[color:rgb(9_41_68_/_18%)] py-7 lg:grid-cols-[minmax(0,0.6fr)_minmax(350px,0.4fr)] lg:items-stretch lg:gap-12 lg:py-10">
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-4 text-[11px] tracking-[0.12em]">
            <span className="font-bold text-[var(--terracotta)]">CONTACT</span>
            <span className="h-px w-5 bg-[var(--terracotta)]" />
            <span className="opacity-52">GET IN TOUCH</span>
          </div>

          <h1 className="font-editorial mt-5 text-[2.45rem] leading-[1.16] font-semibold tracking-[-0.05em] sm:text-5xl lg:text-[3.25rem]">
            Tell us what
            <br />
            you found.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 opacity-68 sm:text-[15px]">
            Every piece on DECHIVE is checked by a person, and people still miss
            things. If you spot an error, have a question, or want to work
            together, write to us. English or Korean is fine.
          </p>
        </div>

        <div className="border border-[color:rgb(9_41_68_/_14%)] bg-[color:rgb(255_255_255_/_16%)] px-6 py-7 sm:px-8 lg:flex lg:flex-col lg:justify-center">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[var(--terracotta)]">
            DIRECT CONTACT
          </p>
          <div className="mt-5 divide-y divide-[color:rgb(9_41_68_/_13%)] border-y border-[color:rgb(9_41_68_/_15%)]">
            {contactDetails.map((contact) => (
              <a
                key={contact.label}
                href={contact.href}
                className="group block py-5 transition-colors hover:text-[var(--terracotta)]"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[10px] font-bold tracking-[0.18em] opacity-48">
                    {contact.label}
                  </span>
                  <span className="text-xs text-[var(--terracotta)]">
                    {contact.action} →
                  </span>
                </div>
                <p className="font-editorial mt-2 text-lg font-semibold break-all sm:text-xl">
                  {contact.value}
                </p>
              </a>
            ))}
          </div>
          <p className="mt-5 text-[11px] leading-5 opacity-52">
            We reply in the order messages arrive. Email is best; we are on
            Korea Standard Time (UTC+9).
          </p>
        </div>
      </section>

      <section className="border-b border-[color:rgb(9_41_68_/_14%)] py-7">
        <div className="flex items-baseline gap-4">
          <span className="font-editorial text-sm opacity-50">01</span>
          <h2 className="font-editorial text-xl font-semibold sm:text-2xl">
            What to write about
          </h2>
        </div>

        <div className="mt-5 grid gap-3 sm:pl-9 md:grid-cols-2">
          {inquiryTypes.map((inquiry) => (
            <article
              key={inquiry.number}
              className="border border-[color:rgb(9_41_68_/_11%)] bg-[color:rgb(255_255_255_/_14%)] p-5"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-editorial text-sm text-[var(--terracotta)]">
                  {inquiry.number}
                </span>
                <span className="text-[9px] font-bold tracking-[0.2em] opacity-42">
                  {inquiry.english}
                </span>
              </div>
              <h3 className="font-editorial mt-7 text-lg font-semibold">
                {inquiry.title}
              </h3>
              <p className="mt-2 text-xs leading-5 opacity-60">
                {inquiry.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-7 border-b border-[color:rgb(9_41_68_/_14%)] py-7 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] lg:gap-12">
        <div>
          <div className="flex items-baseline gap-4">
            <span className="font-editorial text-sm opacity-50">02</span>
            <h2 className="font-editorial text-xl font-semibold sm:text-2xl">
              What helps us reply
            </h2>
          </div>
          <p className="mt-4 pl-0 text-xs leading-6 opacity-60 sm:pl-9">
            There is no form. These three things help us answer faster and more
            accurately.
          </p>
        </div>

        <ol className="divide-y divide-[color:rgb(9_41_68_/_12%)] border-y border-[color:rgb(9_41_68_/_14%)]">
          <li className="grid gap-2 py-4 sm:grid-cols-[42px_150px_minmax(0,1fr)] sm:items-baseline">
            <span className="font-editorial text-sm text-[var(--terracotta)]">
              01
            </span>
            <strong className="font-editorial font-semibold">
              Which piece
            </strong>
            <span className="text-xs leading-5 opacity-58">
              The link, or the title of the piece you mean
            </span>
          </li>
          <li className="grid gap-2 py-4 sm:grid-cols-[42px_150px_minmax(0,1fr)] sm:items-baseline">
            <span className="font-editorial text-sm text-[var(--terracotta)]">
              02
            </span>
            <strong className="font-editorial font-semibold">
              What you saw
            </strong>
            <span className="text-xs leading-5 opacity-58">
              What looks wrong or unclear, and what you expected
            </span>
          </li>
          <li className="grid gap-2 py-4 sm:grid-cols-[42px_150px_minmax(0,1fr)] sm:items-baseline">
            <span className="font-editorial text-sm text-[var(--terracotta)]">
              03
            </span>
            <strong className="font-editorial font-semibold">
              Your source
            </strong>
            <span className="text-xs leading-5 opacity-58">
              An official page, a doc, or a screenshot if you have one
            </span>
          </li>
        </ol>
      </section>

      <section className="grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-[var(--terracotta)]">
            START WITH AN EMAIL
          </p>
          <h2 className="font-editorial mt-3 text-2xl leading-snug font-semibold sm:text-3xl">
            Corrections make the record better.
          </h2>
          <p className="mt-3 max-w-2xl text-xs leading-6 opacity-62 sm:text-[13px]">
            A short note is enough. Fixed pieces keep their address, so the link
            you shared stays right.
          </p>
        </div>
        <a
          href="mailto:heavenis0113@gmail.com"
          className="inline-flex h-10 w-fit items-center border border-[var(--terracotta)] px-5 text-xs font-semibold text-[var(--terracotta)] transition-colors hover:bg-[var(--terracotta)] hover:text-[#fffaf2]"
        >
          Email us →
        </a>
      </section>
    </main>
  );
}
