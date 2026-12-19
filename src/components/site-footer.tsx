import Image from "next/image";
import Link from "next/link";

// Same footer form on every DECHIVE site: mark + line, links with the
// privacy policy emphasised, then a separated business registration line.
const footerNavigation = [
  { href: "/knowledge", label: "Knowledge" },
  { href: "/ai-update", label: "AI Updates" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[color:rgb(9_41_68_/_12%)] bg-[color:rgb(9_41_68_/_3%)] text-[var(--navy)]">
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-9 pb-7 sm:px-7 lg:px-10 xl:px-12">
        <div className="flex flex-col gap-5 pb-6 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[13px] leading-none font-bold tracking-[0.2em]"
              aria-label="DECHIVE 홈"
            >
              <Image
                src="/brand/dechive-mark.png"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5 shrink-0"
              />
              <span>DECHIVE</span>
            </Link>
            <p className="mt-2.5 text-[13px] opacity-60">
              AI creates, Humans verify
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]"
            aria-label="Footer"
          >
            {footerNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="opacity-70 transition-opacity hover:opacity-100"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/privacy"
              className="font-semibold transition-opacity hover:opacity-60"
            >
              Privacy Policy
            </Link>
          </nav>
        </div>
        <p className="border-t border-[color:rgb(9_41_68_/_9%)] pt-4 text-xs opacity-55">
          © 2026 Dechive AI Center · Business Registration No. 170-09-03667
        </p>
      </div>
    </footer>
  );
}
