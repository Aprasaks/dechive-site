// Shapes of the content built from the Obsidian vault (scripts/build-from-vault.mjs).
import type { PortableTextBlock } from "@portabletext/types";

type ImageDimensions = {
  aspectRatio: number;
  height: number;
  width: number;
};

export type KnowledgeImage = {
  _key?: string;
  _type: "image" | "bodyImage" | "relatedImage";
  alt: string;
  caption?: string;
  asset: {
    _id: string;
    url: string;
    metadata: {
      dimensions: ImageDimensions;
    };
  };
};

export type KnowledgeBodyImage = KnowledgeImage & {
  _key: string;
  _type: "bodyImage";
};

type KnowledgeCodeBlock = {
  _key: string;
  _type: "code";
  code?: string;
  filename?: string;
  language?: string;
};

export type KnowledgeTable = {
  _key: string;
  _type: "table";
  caption?: string;
  rows: {
    _key: string;
    _type: "tableRow";
    cells: string[];
  }[];
};

export type KnowledgeBodyBlock =
  PortableTextBlock | KnowledgeBodyImage | KnowledgeCodeBlock | KnowledgeTable;

export type KnowledgeSummary = {
  _id: string;
  title: string;
  summary: string;
  slug: string;
  publishedAt: string;
  updatedAt: string;
  /** Display name of the category from the vault's 분류 지도. */
  category?: string;
  categorySlug?: string;
  /** foundations = ordered course; topics = standalone pieces. */
  layer?: "foundations" | "topics";
  tags: string[];
  keywords: string[];
  thumbnail: KnowledgeImage;
  bodyText: string;
};

export type KnowledgePost = KnowledgeSummary & {
  body: KnowledgeBodyBlock[];
};

export type AiUpdateRelatedImage = KnowledgeImage & {
  _key: string;
  _type: "relatedImage";
};

export type AiUpdateBodyBlock =
  PortableTextBlock | AiUpdateRelatedImage | KnowledgeTable;

export type AiUpdateSummary = {
  _id: string;
  title: string;
  summary: string;
  slug: string;
  publishedAt: string;
  updatedAt: string;
  thumbnail: KnowledgeImage;
  bodyText: string;
};

export type AiUpdatePost = AiUpdateSummary & {
  body: AiUpdateBodyBlock[];
  changes: PortableTextBlock[];
  possibilities: PortableTextBlock[];
  officialLink: string;
  officialLinkLabel: string;
};
