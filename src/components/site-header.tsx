import Link from "next/link";

// Research joins the menu when the first report is published (plan: 플랫폼/dechive.dev/README).
const navigation = [
  { href: "/ai-update", label: "AI Updates" },
  { href: "/knowledge", label: "Knowledge" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-[1320px] px-5 text-[var(--navy)] sm:px-7 lg:px-10">
      <div className="grid grid-cols-[auto_1fr] items-center gap-y-4 border-b-2 border-[var(--navy)] pt-6 pb-4 lg:grid-cols-[1fr_auto_1fr] lg:py-7">
        <Link
          href="/"
          className="font-editorial text-[1.6rem] leading-none font-bold tracking-[0.12em] lg:text-[2.25rem]"
          aria-label="DECHIVE home"
        >
          DECHIVE
        </Link>

        <nav
          className="order-last col-span-2 flex items-center gap-7 lg:order-none lg:col-span-1 lg:gap-9"
          aria-label="Main menu"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="py-1 text-[15px] whitespace-nowrap underline-offset-8 hover:underline lg:text-base"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="font-editorial justify-self-end text-right text-[13px] leading-tight text-[var(--accent)] italic sm:text-base lg:text-lg">
          AI creates. Humans verify.
        </p>
      </div>
    </header>
  );
}
