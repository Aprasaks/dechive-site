import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { practices } from "@/data/practices";
import { formatUpdateDate } from "@/lib/ai-update";
import {
  formatPublishedDate,
  readingTime,
  splitKnowledgeTitle,
} from "@/lib/knowledge";
import { getAiUpdates } from "@/sanity/lib/ai-update";
import { getKnowledgePosts } from "@/sanity/lib/knowledge";
import { knowledgeImageUrl } from "@/sanity/lib/knowledge-image";
import type { KnowledgeSummary } from "@/sanity/lib/types";

// Sanity Live keeps active sessions fresh. This timed fallback also catches
// publications that happen while no browser is connected to the live stream.
export const revalidate = 60;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        { url: "/knowledge/rss.xml", title: "DECHIVE Knowledge" },
        { url: "/ai-update/rss.xml", title: "DECHIVE AI Update" },
      ],
    },
  },
};

const bookCover =
  "https://contents.kyobobook.co.kr/sih/fit-in/150x0/pdt/480D260993540.jpg";

const books = [
  {
    title: "만들기전에 검증하라",
    description: "바이브코딩, 1인기업, AI SaaS의 착각들",
    meta: "윤강혁 · e퍼플 · 2026.09.04",
  },
];

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-bold tracking-[0.22em] text-[var(--navy)] sm:text-base">
      {children}
    </h2>
  );
}

function KnowledgeImage({
  post,
  priority = false,
  sizes,
}: {
  post: KnowledgeSummary;
  priority?: boolean;
  sizes: string;
}) {
  return (
    <Image
      src={knowledgeImageUrl(
        post.thumbnail,
        priority ? 1600 : 800,
        priority ? 900 : 450,
      )}
      alt={post.thumbnail.alt}
      fill
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      sizes={sizes}
      className="object-contain"
    />
  );
}

export default async function Home() {
  const [knowledgePosts, allAiUpdates] = await Promise.all([
    getKnowledgePosts(),
    getAiUpdates(),
  ]);
  const aiUpdates = allAiUpdates.slice(0, 4);
  const featuredAiUpdate = aiUpdates[0];
  const featuredPractice = practices[0];
  const [featuredKnowledge, ...moreKnowledge] = knowledgePosts;
  const { headline, subheading } = splitKnowledgeTitle(
    featuredKnowledge?.title ?? "Dataset이란 무엇인가",
  );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 pt-4 pb-8 text-[var(--navy)] sm:px-7 lg:px-10 xl:px-12">
      <section className="grid gap-6 border-b border-[color:rgb(9_41_68_/_18%)] pb-5 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:items-stretch lg:gap-9">
        <div className="flex flex-col justify-center py-4 lg:pr-3">
          <div className="mb-4 flex items-center gap-4 text-xs tracking-[0.08em]">
            <span className="font-bold text-[var(--terracotta)]">
              {featuredKnowledge?.category?.toUpperCase() ?? "KNOWLEDGE"}
            </span>
            <span className="h-px w-5 bg-[var(--terracotta)]" />
            <time
              className="opacity-55"
              dateTime={featuredKnowledge?.publishedAt ?? "2026-09-06"}
            >
              {featuredKnowledge
                ? formatPublishedDate(featuredKnowledge.publishedAt)
                : "2026.09.06"}
            </time>
          </div>

          <h1 className="font-editorial break-keep">
            <span className="block text-[2rem] leading-[1.18] font-semibold tracking-[-0.035em] text-balance sm:text-[2.2rem] lg:text-[2.45rem]">
              {headline}
            </span>
            {subheading ? (
              <span className="mt-2.5 block text-xl leading-snug font-medium tracking-[-0.025em] opacity-68 sm:text-[1.3rem] lg:text-[1.45rem]">
                {subheading}
              </span>
            ) : null}
          </h1>
          <p className="mt-4 max-w-[35rem] text-[15px] leading-7 opacity-72 sm:text-base">
            {featuredKnowledge?.summary ??
              "데이터셋은 단순한 데이터의 모음이 아니라, 세상을 이해하고 문제를 해결하기 위한 출발점입니다. 무엇을 담고, 어떻게 만들며, 어떤 가치를 가질 수 있는지 데이터셋의 본질을 살펴봅니다."}
          </p>
          <Link
            href={
              featuredKnowledge
                ? `/knowledge/${featuredKnowledge.slug}`
                : "/knowledge"
            }
            className="mt-5 w-fit bg-[var(--terracotta)] px-6 py-3 text-sm font-semibold text-[#fffaf2]"
          >
            읽어보기 <span aria-hidden="true">→</span>
          </Link>
        </div>

        {featuredKnowledge ? (
          <Link
            href={`/knowledge/${featuredKnowledge.slug}`}
            className="relative block aspect-[16/9] overflow-hidden border border-[color:rgb(9_41_68_/_14%)] bg-[var(--background)]"
            aria-label={`${featuredKnowledge.title} 읽기`}
          >
            <KnowledgeImage
              post={featuredKnowledge}
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </Link>
        ) : (
          <div className="flex aspect-[16/9] items-end border border-[color:rgb(9_41_68_/_14%)] bg-[var(--navy)] p-6 text-[#fffaf2] sm:p-8">
            <div>
              <p className="text-[10px] font-bold tracking-[0.22em] text-[color:rgb(255_250_242_/_58%)]">
                DECHIVE KNOWLEDGE
              </p>
              <p className="font-editorial mt-3 max-w-sm text-2xl leading-snug font-semibold">
                첫 번째 이야기를 준비하고 있습니다.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="border-b border-[color:rgb(9_41_68_/_18%)] py-4">
        <SectionHeading>LATEST</SectionHeading>
        <div className="mt-3 grid divide-y divide-[color:rgb(9_41_68_/_14%)] border-y border-[color:rgb(9_41_68_/_14%)] lg:grid-cols-3 lg:divide-x lg:divide-y-0 lg:border-y-0">
          {featuredKnowledge ? (
            <article>
              <Link
                href={`/knowledge/${featuredKnowledge.slug}`}
                className="group grid grid-cols-[124px_minmax(0,1fr)] items-center gap-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)] sm:grid-cols-[168px_minmax(0,1fr)] lg:grid-cols-[132px_minmax(0,1fr)] lg:py-1 lg:pr-6 xl:grid-cols-[148px_minmax(0,1fr)]"
                aria-label={`${featuredKnowledge.title} 읽기`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--background)]">
                  <KnowledgeImage
                    post={featuredKnowledge}
                    sizes="(min-width: 1280px) 148px, (min-width: 1024px) 132px, (min-width: 640px) 168px, 124px"
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-center">
                  <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--terracotta)]">
                    KNOWLEDGE
                  </p>
                  <h3 className="font-editorial mt-1.5 line-clamp-3 text-base leading-snug font-semibold transition-opacity group-hover:opacity-60">
                    {featuredKnowledge.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 opacity-68">
                    {featuredKnowledge.summary}
                  </p>
                  <p className="mt-1 text-[11px] opacity-48">
                    {readingTime(featuredKnowledge.bodyText)} min read
                  </p>
                </div>
              </Link>
            </article>
          ) : (
            <article className="flex min-h-28 flex-col justify-center py-4 lg:pr-6">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--terracotta)]">
                KNOWLEDGE
              </p>
              <h3 className="font-editorial mt-1.5 text-base leading-snug font-semibold">
                첫 Knowledge를 준비하고 있습니다
              </h3>
            </article>
          )}

          {featuredAiUpdate ? (
            <article>
              <Link
                href={`/ai-update/${featuredAiUpdate.slug}`}
                aria-label={`${featuredAiUpdate.title} 자세히 보기`}
                className="group grid grid-cols-[124px_minmax(0,1fr)] items-center gap-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)] sm:grid-cols-[168px_minmax(0,1fr)] lg:grid-cols-[132px_minmax(0,1fr)] lg:px-6 lg:py-1 xl:grid-cols-[148px_minmax(0,1fr)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--background)]">
                  <Image
                    src={knowledgeImageUrl(
                      featuredAiUpdate.thumbnail,
                      800,
                      600,
                    )}
                    alt={featuredAiUpdate.thumbnail.alt}
                    fill
                    sizes="(min-width: 1280px) 148px, (min-width: 1024px) 132px, (min-width: 640px) 168px, 124px"
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-center">
                  <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--terracotta)]">
                    AI UPDATE
                  </p>
                  <h3 className="font-editorial mt-1.5 line-clamp-3 text-base leading-snug font-semibold transition-opacity group-hover:opacity-60">
                    {featuredAiUpdate.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 opacity-68">
                    {featuredAiUpdate.summary}
                  </p>
                  <time
                    className="mt-1 text-[11px] opacity-48"
                    dateTime={featuredAiUpdate.publishedAt}
                  >
                    {formatUpdateDate(featuredAiUpdate.publishedAt)}
                  </time>
                </div>
              </Link>
            </article>
          ) : (
            <article className="flex min-h-28 flex-col justify-center py-4 lg:px-6">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--terracotta)]">
                AI UPDATE
              </p>
              <h3 className="font-editorial mt-1.5 text-base leading-snug font-semibold">
                첫 AI Update를 준비하고 있습니다
              </h3>
            </article>
          )}

          <article>
            <Link
              href={featuredPractice.detailHref}
              aria-label={`${featuredPractice.title} 살펴보기`}
              className="group grid grid-cols-[124px_minmax(0,1fr)] items-center gap-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-[var(--terracotta)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)] sm:grid-cols-[168px_minmax(0,1fr)] lg:grid-cols-[132px_minmax(0,1fr)] lg:py-1 lg:pl-6 xl:grid-cols-[148px_minmax(0,1fr)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#e9dfd0]">
                <Image
                  src={featuredPractice.image}
                  alt={featuredPractice.imageAlt}
                  fill
                  sizes="(min-width: 1280px) 148px, (min-width: 1024px) 132px, (min-width: 640px) 168px, 124px"
                  className="object-cover"
                />
              </div>
              <div className="flex min-w-0 flex-col justify-center">
                <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--terracotta)]">
                  PRACTICE
                </p>
                <h3 className="font-editorial mt-1.5 line-clamp-3 text-base leading-snug font-semibold transition-opacity group-hover:opacity-60">
                  {featuredPractice.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-5 opacity-68">
                  {featuredPractice.description}
                </p>
                <p className="mt-1 text-[11px] opacity-48">
                  {featuredPractice.difficulty} · {featuredPractice.duration}
                </p>
              </div>
            </Link>
          </article>
        </div>
      </section>

      <section className="grid border-b border-[color:rgb(9_41_68_/_18%)] lg:grid-cols-3 lg:divide-x lg:divide-[color:rgb(9_41_68_/_14%)]">
        <div className="py-5 lg:pr-6">
          <div className="flex items-center justify-between">
            <SectionHeading>KNOWLEDGE</SectionHeading>
            <Link
              href="/knowledge"
              className="text-xs text-[var(--terracotta)] transition-opacity hover:opacity-60"
            >
              더보기 →
            </Link>
          </div>

          {featuredKnowledge ? (
            <>
              <Link
                href={`/knowledge/${featuredKnowledge.slug}`}
                className="relative mt-3 block aspect-[16/9] overflow-hidden border border-[color:rgb(9_41_68_/_14%)] bg-[var(--background)]"
                aria-label={`${featuredKnowledge.title} 읽기`}
              >
                <KnowledgeImage
                  post={featuredKnowledge}
                  sizes="(min-width: 1024px) 31vw, 100vw"
                />
              </Link>
              <h3 className="font-editorial mt-3 text-lg font-semibold">
                <Link
                  href={`/knowledge/${featuredKnowledge.slug}`}
                  className="transition-opacity hover:opacity-60"
                >
                  {featuredKnowledge.title}
                </Link>
              </h3>
              <p className="mt-1 text-xs leading-5 opacity-62">
                {featuredKnowledge.summary}
              </p>
              <p className="mt-1.5 text-xs opacity-48">
                {readingTime(featuredKnowledge.bodyText)} min read
              </p>

              {moreKnowledge.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {moreKnowledge.slice(0, 2).map((post) => (
                    <article
                      key={post._id}
                      className="grid grid-cols-[72px_1fr] gap-3 border-t border-[color:rgb(9_41_68_/_12%)] pt-3"
                    >
                      <Link
                        href={`/knowledge/${post.slug}`}
                        className="relative block aspect-[16/9] overflow-hidden bg-[var(--background)]"
                        aria-label={`${post.title} 읽기`}
                      >
                        <KnowledgeImage post={post} sizes="72px" />
                      </Link>
                      <div>
                        <h4 className="font-editorial text-sm leading-snug font-semibold">
                          <Link
                            href={`/knowledge/${post.slug}`}
                            className="transition-opacity hover:opacity-60"
                          >
                            {post.title}
                          </Link>
                        </h4>
                        <p className="mt-1 text-[11px] opacity-48">
                          {readingTime(post.bodyText)} min read
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-4 border-t border-[color:rgb(9_41_68_/_12%)] pt-3 text-[11px] opacity-48">
                  다음 Knowledge 글을 준비하고 있습니다.
                </p>
              )}
            </>
          ) : (
            <p className="mt-3 border-y border-[color:rgb(9_41_68_/_12%)] py-8 text-xs leading-5 opacity-50">
              첫 번째 Knowledge를 준비하고 있습니다.
            </p>
          )}
        </div>

        <div className="border-t border-[color:rgb(9_41_68_/_14%)] py-5 lg:border-t-0 lg:px-6">
          <div className="flex items-center justify-between">
            <SectionHeading>AI UPDATE</SectionHeading>
            <Link
              href="/ai-update"
              className="text-xs text-[var(--terracotta)] transition-opacity hover:opacity-60"
            >
              더보기 →
            </Link>
          </div>

          {aiUpdates.length > 0 ? (
            <div className="mt-3 divide-y divide-[color:rgb(9_41_68_/_12%)] border-t border-[color:rgb(9_41_68_/_12%)]">
              {aiUpdates.map((update) => (
                <article
                  key={update._id}
                  className="grid grid-cols-[80px_1fr] gap-3 py-3"
                >
                  <time
                    className="text-[11px] opacity-48"
                    dateTime={update.publishedAt}
                  >
                    {formatUpdateDate(update.publishedAt)}
                  </time>
                  <div>
                    <h3 className="font-editorial text-sm leading-snug font-semibold">
                      <Link
                        href={`/ai-update/${update.slug}`}
                        className="transition-opacity hover:opacity-60"
                      >
                        {update.title}
                      </Link>
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-4 opacity-52">
                      {update.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-3 border-y border-[color:rgb(9_41_68_/_12%)] py-8 text-xs leading-5 opacity-50">
              첫 번째 AI Update를 준비하고 있습니다.
            </p>
          )}
        </div>

        <div className="border-t border-[color:rgb(9_41_68_/_14%)] py-5 lg:border-t-0 lg:pl-6">
          <div className="flex items-center justify-between">
            <SectionHeading>PRACTICE</SectionHeading>
            <Link
              href="/practice"
              className="text-xs text-[var(--terracotta)] transition-opacity hover:opacity-60"
            >
              더보기 →
            </Link>
          </div>

          <div className="mt-3">
            {practices.map((practice) => (
              <article
                key={practice.slug}
                className="grid grid-cols-[minmax(112px,0.44fr)_minmax(0,0.56fr)] gap-4 border-t border-[color:rgb(9_41_68_/_12%)] py-4 first:border-t-0 first:pt-0"
              >
                <Link
                  href={practice.detailHref}
                  className="relative aspect-[16/9] overflow-hidden bg-[#e9dfd0]"
                >
                  <Image
                    src={practice.image}
                    alt={practice.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 44vw, 220px"
                    className="object-cover transition-transform duration-500 hover:scale-[1.02]"
                  />
                  <span className="font-editorial absolute top-2 left-2 flex size-7 items-center justify-center bg-[#fffaf2] text-[10px] text-[var(--terracotta)]">
                    {practice.number}
                  </span>
                </Link>
                <div className="self-center">
                  <h3 className="font-editorial text-base leading-snug font-semibold">
                    <Link
                      href={practice.detailHref}
                      className="transition-opacity hover:opacity-60"
                    >
                      {practice.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs leading-5 opacity-62">
                    {practice.description}
                  </p>
                  <p className="mt-1.5 text-[11px] opacity-48">
                    {practice.difficulty} · {practice.duration}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="flex items-center justify-between">
          <SectionHeading>BOOKS</SectionHeading>
          <Link
            href="/books"
            className="text-xs text-[var(--terracotta)] transition-opacity hover:opacity-60"
          >
            자세히 보기 →
          </Link>
        </div>

        <div className="mt-3 grid gap-5 md:grid-cols-[170px_minmax(0,1fr)]">
          <p className="text-sm leading-6 opacity-60 md:pr-6">
            좋은 책은 좋은 질문을 남깁니다.
          </p>

          {books.map((book) => (
            <Link
              key={book.title}
              href="/books"
              className="grid max-w-xl grid-cols-[72px_1fr] items-center gap-4 transition-opacity hover:opacity-70 md:border-l md:border-[color:rgb(9_41_68_/_14%)] md:pl-6"
              aria-label={`${book.title} 자세히 보기`}
            >
              <div className="relative aspect-[3/4] overflow-hidden border border-[color:rgb(9_41_68_/_14%)] bg-[#e8ddc9]">
                <Image
                  src={bookCover}
                  alt="만들기전에 검증하라 표지"
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-editorial text-base leading-snug font-semibold">
                  {book.title}
                </h3>
                <p className="mt-1 text-xs leading-5 opacity-58">
                  {book.description}
                </p>
                <p className="mt-1.5 text-[11px] opacity-42">{book.meta}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
