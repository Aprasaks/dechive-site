import Image from "next/image";
import Link from "next/link";

// Same footer form on every DECHIVE site, kept to two short lines:
// mark + links (privacy policy emphasised), then the business line.
const footerNavigation = [
  { href: "/knowledge", label: "Knowledge" },
  { href: "/ai-update", label: "AI Updates" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[color:rgb(15_31_46_/_12%)] bg-[color:rgb(15_31_46_/_3%)] text-[var(--navy)]">
      <div className="mx-auto w-full max-w-[1320px] px-5 pt-4 pb-3.5 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs leading-none font-bold tracking-[0.2em]"
            aria-label="DECHIVE home"
          >
            <Image
              src="/brand/dechive-mark.png"
              alt=""
              width={16}
              height={16}
              className="h-4 w-4 shrink-0"
            />
            <span>DECHIVE</span>
          </Link>

          <nav
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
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
        <p className="mt-1.5 text-xs opacity-70">
          © 2026{" "}
          <a
            href="https://dechive.kr"
            className="underline-offset-2 hover:underline"
          >
            DECHIVE AI CENTER
          </a>{" "}
          ·{" "}
          <span className="whitespace-nowrap">
            Business Registration No. 170-09-03667
          </span>
        </p>
      </div>
    </footer>
  );
}
