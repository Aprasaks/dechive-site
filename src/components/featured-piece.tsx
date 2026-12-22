import Image from "next/image";
import Link from "next/link";

import { knowledgeImageUrl } from "@/lib/content/image";
import { pieceLang } from "@/lib/content/lang";
import type { KnowledgeImage } from "@/lib/content/types";
import { displayHeadline, formatPublishedDate } from "@/lib/knowledge";

type FeaturedPieceProps = {
  href: string;
  label: string;
  cta: string;
  piece: {
    title: string;
    summary: string;
    publishedAt: string;
    thumbnail: KnowledgeImage;
  };
};

/** Large opening piece shared by the home, Knowledge and AI Updates pages. */
export function FeaturedPiece({ href, label, cta, piece }: FeaturedPieceProps) {
  const lang = pieceLang(piece.title);

  return (
    <section className="grid gap-7 border-b border-[color:rgb(15_31_46_/_40%)] py-7 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)] lg:items-center lg:gap-16 lg:py-10">
      <div className="order-last lg:order-none">
        <p className="flex flex-wrap gap-x-4 text-xs font-bold tracking-[0.12em] text-[var(--accent)] uppercase">
          <span>{label}</span>
          <span aria-hidden="true">/</span>
          <time dateTime={piece.publishedAt}>
            {formatPublishedDate(piece.publishedAt)}
          </time>
        </p>
        <h1
          lang={lang}
          className="font-editorial mt-5 text-[2.1rem] leading-[1.1] tracking-[-0.03em] text-balance break-keep sm:text-[2.75rem] lg:text-[3.25rem]"
        >
          <Link href={href} className="underline-offset-8 hover:underline">
            {displayHeadline(piece.title)}
          </Link>
        </h1>
        <p
          lang={lang}
          className="mt-5 max-w-[34rem] text-base leading-7 opacity-80 lg:text-[19px] lg:leading-[1.55]"
        >
          {piece.summary}
        </p>
        <Link
          href={href}
          className="mt-6 inline-block py-1 text-[15px] font-bold text-[var(--accent)] underline-offset-4 hover:underline"
        >
          {cta}{" "}
          <span aria-hidden="true" className="ml-2">
            →
          </span>
        </Link>
      </div>

      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[16/9] w-full overflow-hidden"
      >
        <Image
          src={knowledgeImageUrl(piece.thumbnail, 1600, 900)}
          alt={piece.thumbnail.alt}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover"
        />
      </Link>
    </section>
  );
}
