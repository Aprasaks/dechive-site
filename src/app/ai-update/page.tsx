import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { formatUpdateTime, groupAiUpdates } from "@/lib/ai-update";
import { getAiUpdates } from "@/lib/content/ai-update";
import { knowledgeImageUrl } from "@/lib/content/image";
import { pieceLang } from "@/lib/content/lang";
import type { AiUpdateSummary } from "@/lib/content/types";
import { FeaturedPiece } from "@/components/featured-piece";
import { pageMetadata } from "@/lib/seo";

const page = pageMetadata({
  title: "AI Updates | DECHIVE",
  description:
    "What changed in AI and what you can do with it, checked by a person before it is published.",
  path: "/ai-update",
});

export const metadata: Metadata = {
  ...page,
  alternates: {
    ...page.alternates,
    types: { "application/rss+xml": "/ai-update/rss.xml" },
  },
};

function UpdateImage({
  update,
  priority = false,
}: {
  update: AiUpdateSummary;
  priority?: boolean;
}) {
  return (
    <Image
      src={knowledgeImageUrl(update.thumbnail, 1600, 900)}
      alt={update.thumbnail.alt}
      fill
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      sizes="(min-width: 1024px) 57vw, 100vw"
      className="object-contain"
    />
  );
}

export default async function AiUpdatePage() {
  const updates = await getAiUpdates();
  const featured = updates[0];
  const groups = groupAiUpdates(updates);

  if (!featured) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-[1320px] items-center px-5 text-[var(--navy)] sm:px-7 lg:px-10">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[var(--accent)]">
            AI UPDATE
          </p>
          <h1 className="font-editorial mt-4 text-4xl">
            The first AI Update is on its way
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 opacity-70">
            Each update covers what changed and what you can do with it.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1320px] px-5 pt-4 pb-8 text-[var(--navy)] sm:px-7 lg:px-10">
      <FeaturedPiece
        href={`/ai-update/${featured.slug}`}
        label={"AI Update"}
        cta="Read the update"
        piece={featured}
      />

      <section id="latest-updates" className="scroll-mt-16 pt-5">
        <h2 className="font-editorial border-b border-[color:rgb(15_31_46_/_16%)] pb-3 text-[1.75rem] leading-tight tracking-[-0.03em] lg:text-[2rem]">
          Latest updates
        </h2>

        <div>
          {groups.map((group) => (
            <section key={group.key} className="pt-4">
              <h3 className="flex items-center gap-3 text-xs font-semibold tracking-[0.22em]">
                <span>{group.label}</span>
                <span className="opacity-30">·</span>
                <time dateTime={group.key}>{group.date}</time>
              </h3>

              <div className="mt-2 divide-y divide-[color:rgb(15_31_46_/_13%)] border-y border-[color:rgb(15_31_46_/_14%)]">
                {group.items.map((update) => (
                  <article
                    key={update._id}
                    className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-4 py-2.5 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-6 lg:grid-cols-[170px_minmax(0,1fr)] lg:gap-7"
                  >
                    <Link
                      href={`/ai-update/${update.slug}`}
                      className="relative block aspect-[16/9] overflow-hidden border border-[color:rgb(15_31_46_/_14%)] bg-[var(--background)]"
                      aria-label={`Read: ${update.title}`}
                    >
                      <UpdateImage update={update} />
                    </Link>

                    <div className="min-w-0" lang={pieceLang(update.title)}>
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h4 className="font-editorial text-base leading-snug break-keep sm:text-lg">
                          <Link
                            href={`/ai-update/${update.slug}`}
                            className="transition-opacity hover:opacity-60"
                          >
                            {update.title}
                          </Link>
                        </h4>
                        <time
                          className="text-xs tracking-[0.05em] opacity-70"
                          dateTime={update.publishedAt}
                        >
                          {formatUpdateTime(update.publishedAt)}
                        </time>
                      </div>
                      <p className="mt-1 text-[13px] leading-5 opacity-70">
                        {update.summary}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
