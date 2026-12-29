import { PortableText, type PortableTextComponents } from "@portabletext/react";
import Image from "next/image";

import { ArticleTable } from "@/components/article-table";
import { knowledgeImageUrl } from "@/lib/content/image";
import type {
  KnowledgeBodyBlock,
  KnowledgeBodyImage,
  KnowledgeTable,
} from "@/lib/content/types";

type KnowledgeBodyProps = {
  value: KnowledgeBodyBlock[];
};

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="mb-6 text-[15px] leading-8 opacity-82 sm:text-base">
        {children}
      </p>
    ),
    h2: ({ children }) => (
      <h2 className="font-editorial mt-12 mb-5 text-3xl leading-tight tracking-[-0.025em]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="font-editorial mt-9 mb-4 text-2xl leading-snug">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-8 border-l-2 border-[var(--accent)] py-1 pl-5 text-lg leading-8 font-semibold">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mb-6 list-disc space-y-2 pl-6 text-[15px] leading-7 opacity-82 sm:text-base">
        {children}
      </ul>
    ),
    number: ({ children, value }) => (
      <ol
        start={(value.children[0] as { start?: number } | undefined)?.start}
        className="mb-6 list-decimal space-y-2 pl-6 text-[15px] leading-7 opacity-82 sm:text-base"
      >
        {children}
      </ol>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const link = value as { href?: string; openInNewTab?: boolean };
      const isExternal = link.href?.startsWith("http");
      const openInNewTab = link.openInNewTab && isExternal;

      return (
        <a
          href={link.href}
          target={openInNewTab ? "_blank" : undefined}
          rel={openInNewTab ? "noreferrer noopener" : undefined}
          className="font-semibold text-[var(--accent)] underline decoration-1 underline-offset-4"
        >
          {children}
        </a>
      );
    },
    code: ({ children }) => (
      <code className="bg-[color:rgb(15_31_46_/_7%)] px-1.5 py-0.5 text-[0.9em]">
        {children}
      </code>
    ),
  },
  types: {
    table: ({ value }) => <ArticleTable table={value as KnowledgeTable} />,
    bodyImage: ({ value }) => {
      const image = value as KnowledgeBodyImage;

      return (
        <figure className="my-10">
          <Image
            src={knowledgeImageUrl(image, 1400)}
            alt={image.alt}
            width={1400}
            height={Math.round(
              1400 / (image.asset.metadata.dimensions.aspectRatio || 1.5),
            )}
            sizes="(min-width: 768px) 760px, 100vw"
            className="h-auto w-full border border-[color:rgb(15_31_46_/_14%)]"
          />
          {image.caption ? (
            <figcaption className="mt-2 text-xs leading-5 opacity-70">
              {image.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    },
    code: ({ value }) => {
      const code = value as {
        code?: string;
        filename?: string;
        language?: string;
      };

      return (
        <figure className="my-8 overflow-hidden border border-[color:rgb(15_31_46_/_18%)] bg-[var(--navy)] text-[#f4efe6]">
          {code.filename ? (
            <figcaption className="border-b border-white/15 px-4 py-2 text-xs opacity-70">
              {code.filename}
            </figcaption>
          ) : null}
          <pre className="overflow-x-auto p-4 text-sm leading-6">
            <code data-language={code.language}>{code.code}</code>
          </pre>
        </figure>
      );
    },
  },
};

export function KnowledgeBody({ value }: KnowledgeBodyProps) {
  return <PortableText value={value} components={components} />;
}
