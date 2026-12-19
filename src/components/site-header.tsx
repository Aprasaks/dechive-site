"use client";

import Image from "next/image";
import Link from "next/link";

// Research joins the menu when the first report is published (plan: 플랫폼/dechive.dev/README).
const navigation = [
  { href: "/ai-update", label: "AI Updates" },
  { href: "/knowledge", label: "Knowledge" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-50 h-[var(--header-height)] text-[var(--navy)]">
      <div className="relative mx-auto flex h-full w-full max-w-[1440px] items-center px-5 sm:px-7 lg:px-10 xl:px-12">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-bold tracking-[0.24em] sm:text-[15px]"
          aria-label="DECHIVE home"
        >
          <Image
            src="/brand/dechive-mark.png"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 shrink-0"
            priority
          />
          <span>DECHIVE</span>
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex xl:gap-9"
          aria-label="Main menu"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm whitespace-nowrap transition-opacity hover:opacity-60"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="font-handwriting ml-auto text-xl leading-none sm:text-[22px]">
          Humans verify
        </p>
      </div>
    </header>
  );
}
