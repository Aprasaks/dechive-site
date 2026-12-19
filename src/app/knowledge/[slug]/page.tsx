import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { KnowledgeBody } from "@/components/knowledge-body";
import {
  formatPublishedDate,
  readingTime,
  splitKnowledgeTitle,
} from "@/lib/knowledge";
import { knowledgeNeighbors } from "@/lib/knowledge-order";
import { getKnowledgePost, getKnowledgePosts } from "@/lib/content/knowledge";
import { pieceLang } from "@/lib/content/lang";
import { knowledgeImageUrl } from "@/lib/content/image";
import {
  articleLd,
  breadcrumbs,
  jsonLdScript,
  laterDate,
  ogBase,
} from "@/lib/seo";

type KnowledgePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getKnowledgePosts();

  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: KnowledgePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getKnowledgePost(slug);

  if (!post) {
    return {};
  }

  const image = knowledgeImageUrl(post.thumbnail, 1200, 630);

  return {
    title: `${post.title} | DECHIVE`,
    description: post.summary,
    keywords: post.keywords,
    alternates: { canonical: `/knowledge/${post.slug}` },
    openGraph: {
      ...ogBase,
      type: "article",
      title: post.title,
      description: post.summary,
      url: `/knowledge/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: laterDate(post.publishedAt, post.updatedAt),
      section: post.category,
      tags: post.keywords,
      images: [
        { url: image, width: 1200, height: 630, alt: post.thumbnail.alt },
      ],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default async function KnowledgeDetailPage({
  params,
}: KnowledgePageProps) {
  const { slug } = await params;
  const post = await getKnowledgePost(slug);

  if (!post) {
    notFound();
  }

  const { headline, subheading } = splitKnowledgeTitle(post.title);
  const { previous, next, related } = knowledgeNeighbors(
    await getKnowledgePosts(),
    post.slug,
  );

  const path = `/knowledge/${post.slug}`;
  const jsonLd = jsonLdScript(
    articleLd({
      type: "Article",
      title: post.title,
      summary: post.summary,
      path,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      image: knowledgeImageUrl(post.thumbnail, 1200, 630),
      extra: { keywords: post.keywords, articleSection: post.category },
    }),
    breadcrumbs([
      { name: "Home", path: "/" },
      { name: "Knowledge", path: "/knowledge" },
      { name: post.title, path },
    ]),
  );
  const updatedLabel = formatPublishedDate(post.updatedAt);
  const showUpdated =
    Boolean(post.updatedAt) &&
    updatedLabel !== formatPublishedDate(post.publishedAt) &&
    laterDate(post.publishedAt, post.updatedAt) === post.updatedAt;

  return (
    <main className="mx-auto w-full max-w-[1240px] px-5 pt-7 pb-16 text-[var(--navy)] sm:px-7 lg:px-10 xl:px-12">
      <article lang={pieceLang(post.title)}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd,
          }}
        />
        <header className="grid gap-7 border-b border-[color:rgb(9_41_68_/_18%)] pb-8 lg:grid-cols-[minmax(0,0.46fr)_minmax(0,0.54fr)] lg:items-center lg:gap-12">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.07em]">
              <span className="font-bold text-[var(--terracotta)]">
                {post.category?.toUpperCase() ?? "KNOWLEDGE"}
              </span>
              <span className="h-px w-5 bg-[var(--terracotta)]" />
              <time className="opacity-50" dateTime={post.publishedAt}>
                {formatPublishedDate(post.publishedAt)}
              </time>
              {showUpdated ? (
                <>
                  <span className="opacity-30">·</span>
                  <span className="opacity-50">
                    Updated{" "}
                    <time dateTime={post.updatedAt}>{updatedLabel}</time>
                  </span>
                </>
              ) : null}
              <span className="opacity-30">·</span>
              <span className="opacity-50">
                {readingTime(post.bodyText)} min read
              </span>
            </div>

            <h1 className="font-editorial mt-5 break-keep">
              <span className="block text-[2.15rem] leading-[1.18] font-semibold tracking-[-0.04em] text-balance sm:text-[2.5rem] lg:text-[2.75rem]">
                {headline}
              </span>
              {subheading ? (
                <span className="mt-3 block text-xl leading-snug font-medium tracking-[-0.025em] opacity-68 sm:text-2xl lg:text-[1.625rem]">
                  {subheading}
                </span>
              ) : null}
            </h1>
            <p className="mt-5 text-sm leading-7 opacity-68 sm:text-[15px]">
              {post.summary}
            </p>
          </div>

          <figure>
            <div className="relative aspect-[16/9] overflow-hidden border border-[color:rgb(9_41_68_/_14%)]">
              <Image
                src={knowledgeImageUrl(post.thumbnail, 1600, 900)}
                alt={post.thumbnail.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            {post.thumbnail.caption ? (
              <figcaption className="mt-2 text-xs leading-5 opacity-50">
                {post.thumbnail.caption}
              </figcaption>
            ) : null}
          </figure>
        </header>

        <div className="mx-auto max-w-[760px] pt-10 sm:pt-14">
          <KnowledgeBody value={post.body} />

          {post.keywords.length > 0 ? (
            <footer className="mt-14 border-t border-[color:rgb(9_41_68_/_16%)] pt-6">
              <p className="text-[11px] font-bold tracking-[0.18em] opacity-55">
                KEYWORDS
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {post.keywords.map((keyword) => (
                  <li
                    key={keyword}
                    className="border border-[color:rgb(9_41_68_/_18%)] px-3 py-1.5 text-xs"
                  >
                    {keyword}
                  </li>
                ))}
              </ul>
            </footer>
          ) : null}

          {previous || next || related.length > 0 ? (
            <nav
              aria-label="Keep reading"
              className="mt-14 border-t border-[color:rgb(9_41_68_/_16%)] pt-6"
            >
              <p className="text-[11px] font-bold tracking-[0.18em] opacity-55">
                Keep reading
              </p>
              {previous || next ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {previous ? (
                    <Link
                      href={`/knowledge/${previous.slug}`}
                      className="group border border-[color:rgb(9_41_68_/_16%)] p-4 transition-colors hover:border-[var(--terracotta)]"
                    >
                      <span className="text-[11px] font-semibold tracking-[0.08em] text-[var(--terracotta)]">
                        ← Previous
                      </span>
                      <span className="mt-2 block text-sm leading-6 font-semibold break-keep group-hover:text-[var(--terracotta)]">
                        {previous.title}
                      </span>
                    </Link>
                  ) : (
                    <span className="hidden sm:block" />
                  )}
                  {next ? (
                    <Link
                      href={`/knowledge/${next.slug}`}
                      className="group border border-[color:rgb(9_41_68_/_16%)] p-4 text-right transition-colors hover:border-[var(--terracotta)]"
                    >
                      <span className="text-[11px] font-semibold tracking-[0.08em] text-[var(--terracotta)]">
                        Next →
                      </span>
                      <span className="mt-2 block text-sm leading-6 font-semibold break-keep group-hover:text-[var(--terracotta)]">
                        {next.title}
                      </span>
                    </Link>
                  ) : null}
                </div>
              ) : null}
              {related.length > 0 ? (
                <div className="mt-8">
                  <p className="text-xs font-semibold opacity-60">
                    {post.category
                      ? `More in ${post.category}`
                      : "More in this section"}
                  </p>
                  <ul className="mt-3 divide-y divide-[color:rgb(9_41_68_/_12%)]">
                    {related.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/knowledge/${item.slug}`}
                          className="block py-3 text-sm leading-6 break-keep transition-colors hover:text-[var(--terracotta)]"
                        >
                          {item.title}
                          <span className="mt-0.5 line-clamp-2 text-xs leading-5 opacity-55">
                            {item.summary}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </nav>
          ) : null}

          <Link
            href="/knowledge"
            className="mt-10 inline-block border-b border-[var(--terracotta)] pb-1 text-sm font-semibold text-[var(--terracotta)] transition-opacity hover:opacity-60"
          >
            ← All Knowledge
          </Link>
        </div>
      </article>
    </main>
  );
}
