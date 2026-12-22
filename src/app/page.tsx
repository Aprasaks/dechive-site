import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { FeaturedPiece } from "@/components/featured-piece";
import {
  displayHeadline,
  formatPublishedDate,
  readingTime,
} from "@/lib/knowledge";
import { getAiUpdates } from "@/lib/content/ai-update";
import { getKnowledgePosts } from "@/lib/content/knowledge";
import { knowledgeImageUrl } from "@/lib/content/image";
import { pieceLang } from "@/lib/content/lang";
import {
  jsonLdScript,
  pageMetadata,
  SITE_DESCRIPTION,
  website,
} from "@/lib/seo";

const home = pageMetadata({
  title: "DECHIVE — AI creates. Humans verify.",
  description: SITE_DESCRIPTION,
  path: "/",
});

export const metadata: Metadata = {
  ...home,
  title: { absolute: "DECHIVE — AI creates. Humans verify." },
  alternates: {
    ...home.alternates,
    types: {
      "application/rss+xml": [
        { url: "/knowledge/rss.xml", title: "DECHIVE Knowledge" },
        { url: "/ai-update/rss.xml", title: "DECHIVE AI Update" },
      ],
    },
  },
};

function SectionHeading({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="font-editorial text-[1.75rem] leading-tight tracking-[-0.03em] lg:text-[2rem]">
        {title}
      </h2>
      <Link
        href={href}
        aria-label={`View all ${title}`}
        className="py-1 text-[15px] font-bold whitespace-nowrap text-[var(--accent)] underline-offset-4 hover:underline"
      >
        View all{" "}
        <span aria-hidden="true" className="ml-2">
          →
        </span>
      </Link>
    </div>
  );
}

export default async function Home() {
  const [knowledgePosts, allAiUpdates] = await Promise.all([
    getKnowledgePosts(),
    getAiUpdates(),
  ]);
  // The newest Knowledge piece opens the page; the row continues from the next one.
  const [featured, ...moreKnowledge] = knowledgePosts;

  return (
    <main className="mx-auto w-full max-w-[1320px] px-5 pb-16 text-[var(--navy)] sm:px-7 lg:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(website) }}
      />
      <FeaturedPiece
        href={`/knowledge/${featured.slug}`}
        label={featured.category ?? "Knowledge"}
        cta="Read the explainer"
        piece={featured}
      />

      <section className="border-b border-[color:rgb(15_31_46_/_40%)] pt-5 pb-7">
        <SectionHeading title="Knowledge" href="/knowledge" />
        <div className="mt-4 grid gap-x-[30px] gap-y-8 md:grid-cols-3">
          {moreKnowledge.slice(0, 3).map((post) => (
            <article key={post._id} className="group relative">
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  src={knowledgeImageUrl(post.thumbnail, 800, 450)}
                  alt={post.thumbnail.alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover"
                />
              </div>
              <h3
                lang={pieceLang(post.title)}
                className="font-editorial mt-3.5 text-[1.4rem] leading-[1.22] tracking-[-0.02em] break-keep lg:text-2xl"
              >
                <Link
                  href={`/knowledge/${post.slug}`}
                  className="underline-offset-4 group-hover:underline after:absolute after:inset-0"
                >
                  {displayHeadline(post.title)}
                </Link>
              </h3>
              <p className="mt-2 text-sm opacity-70">
                {readingTime(post.bodyText)} min read
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="pt-5">
        <SectionHeading title="Latest AI updates" href="/ai-update" />
        <ul className="mt-4 divide-y divide-[color:rgb(15_31_46_/_16%)] border-t border-[color:rgb(15_31_46_/_16%)]">
          {allAiUpdates.slice(0, 5).map((update) => (
            <li
              key={update._id}
              className="grid gap-x-5 gap-y-1 py-3 sm:grid-cols-[94px_minmax(0,1fr)] sm:items-baseline"
            >
              <time
                className="text-sm opacity-70"
                dateTime={update.publishedAt}
              >
                {formatPublishedDate(update.publishedAt)}
              </time>
              <Link
                href={`/ai-update/${update.slug}`}
                lang={pieceLang(update.title)}
                className="font-editorial text-lg leading-7 underline-offset-4 hover:underline lg:text-[21px]"
              >
                {update.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
