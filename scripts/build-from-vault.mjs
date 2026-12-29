#!/usr/bin/env node
// Build dechive.dev content from the Obsidian vault (the only place originals live).
//
//   node scripts/build-from-vault.mjs          write src/content/*.json + public/media/*
//   DECHIVE_DEV_VAULT=<dir> overrides the vault folder (플랫폼/dechive.dev).
//
// Vault layout: 글/*.md (published; `kind: knowledge | ai-update`), media/, 분류 지도.md
// (Knowledge categories and allowed tags, in its ```json block). 초안/ and 조사 기록/ are never read.
// Body markdown is a small fixed subset (paragraph, ##/###, >, -/1. lists, tables,
// images with a title caption, "Table: caption" above a table, ``` code, **strong**, *em*, `code`, [link](url)),
// turned back into the Portable Text blocks the page components render.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import prettier from "prettier";
import sharp from "sharp";

const root = process.cwd();
const VAULT =
  process.env.DECHIVE_DEV_VAULT ||
  path.join(
    os.homedir(),
    "Library/Mobile Documents/iCloud~md~obsidian/Documents/플랫폼/dechive.dev",
  );
const OUT = path.join(root, "src/content");
const MEDIA_OUT = path.join(root, "public/media");

// ---------- frontmatter ----------
function readNote(file) {
  const text = fs.readFileSync(file, "utf8");
  const m = text.match(/^---\n([\s\S]*?)\n---\n\n?/);
  if (!m) throw Error(`no properties: ${file}`);
  const meta = {};
  let listKey = null;
  for (const line of m[1].split("\n")) {
    const item = line.match(/^ {2}- (.*)$/);
    if (item && listKey) {
      meta[listKey].push(JSON.parse(item[1]));
      continue;
    }
    const kv = line.match(/^([A-Za-z]+):(?: (.*))?$/);
    if (!kv) throw Error(`bad property line in ${file}: ${line}`);
    if (kv[2] === undefined) {
      listKey = kv[1];
      meta[listKey] = [];
    } else {
      listKey = null;
      meta[kv[1]] = JSON.parse(kv[2]);
    }
  }
  return { meta, body: text.slice(m[0].length) };
}

// ---------- inline markdown -> spans ----------
let keyN = 0;
const key = (p) => `${p}${(keyN++).toString(36)}`;

function parseInline(src, markDefs) {
  const spans = [];
  const push = (text, marks) => {
    if (!text) return;
    const last = spans[spans.length - 1];
    if (last && last.marks.join() === marks.join()) last.text += text;
    else spans.push({ _type: "span", _key: key("s"), marks: [...marks], text });
  };
  const walk = (s, marks) => {
    let i = 0;
    let plain = "";
    const flush = () => {
      push(plain, marks);
      plain = "";
    };
    while (i < s.length) {
      const rest = s.slice(i);
      let m;
      if ((m = rest.match(/^\[((?:[^\[\]]|\[[^\]]*\])+)\]\(([^)\s]+)\)/))) {
        flush();
        const k = key("l");
        // Links open in a new tab (every original link did; the renderer keeps internal links in place).
        markDefs.push({
          _key: k,
          _type: "link",
          href: m[2],
          openInNewTab: true,
        });
        walk(m[1], [...marks, k]);
        i += m[0].length;
      } else if ((m = rest.match(/^\*\*(.+?)\*\*(?!\*)/))) {
        flush();
        walk(m[1], [...marks, "strong"]);
        i += m[0].length;
      } else if (
        (m = rest.match(/^`` (.+?) ``/)) ||
        (m = rest.match(/^`([^`]+)`/))
      ) {
        flush();
        push(m[1], [...marks, "code"]);
        i += m[0].length;
      } else if ((m = rest.match(/^\*([^*\s](?:[^*]*[^*\s])?)\*/))) {
        flush();
        walk(m[1], [...marks, "em"]);
        i += m[0].length;
      } else {
        plain += s[i];
        i += 1;
      }
    }
    flush();
  };
  walk(src, []);
  // Sanity stores marks innermost-last; keep a stable order (strong/em/code, then links).
  for (const sp of spans) {
    const dec = sp.marks.filter((x) => ["strong", "em", "code"].includes(x));
    const links = sp.marks.filter((x) => !dec.includes(x));
    sp.marks = [...dec, ...links];
  }
  return spans.length
    ? spans
    : [{ _type: "span", _key: key("s"), marks: [], text: "" }];
}

function textBlock(text, style = "normal", listItem) {
  const markDefs = [];
  const children = parseInline(text, markDefs);
  const used = new Set(children.flatMap((c) => c.marks));
  const b = {
    _type: "block",
    _key: key("b"),
    style,
    markDefs: markDefs.filter((d) => used.has(d._key)),
    children,
  };
  if (listItem) Object.assign(b, { listItem, level: 1 });
  return b;
}

// ---------- block markdown -> Portable Text ----------
function parseBody(md, images, imageType) {
  const lines = md.replace(/\s+$/, "").split("\n");
  const blocks = [];
  let i = 0;
  const isStart = (l) =>
    /^(#{2,3} |> |- |\d+\. |\||!\[|\s*```|Table: )/.test(l) || l.trim() === "";
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "") {
      i++;
      continue;
    }
    let m;
    // A fence may be indented, as under a numbered step; its indent is not code.
    if ((m = line.match(/^(\s*)```(.*)$/))) {
      const indent = m[1].length;
      const language = m[2].trim();
      const body = [];
      i++;
      while (i < lines.length && lines[i].trim() !== "```")
        body.push(lines[i++].replace(new RegExp(`^\\s{0,${indent}}`), ""));
      i++;
      blocks.push({
        _type: "code",
        _key: key("c"),
        code: body.join("\n"),
        language,
      });
    } else if ((m = line.match(/^(#{2,3}) (.*)$/))) {
      blocks.push(textBlock(m[2], m[1] === "##" ? "h2" : "h3"));
      i++;
    } else if (line.startsWith("> ")) {
      const q = [];
      while (i < lines.length && lines[i].startsWith("> "))
        q.push(lines[i++].slice(2));
      blocks.push(textBlock(q.join("\n"), "blockquote"));
    } else if ((m = line.match(/^- (.*)$/))) {
      blocks.push(textBlock(m[1], "normal", "bullet"));
      i++;
    } else if ((m = line.match(/^(\d+)\. (.*)$/))) {
      const item = textBlock(m[2], "normal", "number");
      // A list that carries on after a code block or picture keeps its number.
      if (blocks.at(-1)?.listItem !== "number" && Number(m[1]) > 1)
        item.start = Number(m[1]);
      blocks.push(item);
      i++;
    } else if (
      line.startsWith("|") ||
      (line.startsWith("Table: ") && lines[i + 1]?.startsWith("|"))
    ) {
      // Optional caption line right above the table: "Table: <caption>"
      const caption = line.startsWith("Table: ")
        ? lines[i++].slice(7)
        : undefined;
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        const l = lines[i++];
        if (/^\|(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(l)) continue;
        const cells = l
          .slice(2, -2)
          .split(/ (?<!\\)\| /)
          .map((c) => c.replace(/\\\|/g, "|").replace(/<br>/g, "\n"));
        rows.push({ _type: "tableRow", _key: key("r"), cells });
      }
      blocks.push({
        _type: "table",
        _key: key("t"),
        ...(caption ? { caption } : {}),
        rows,
      });
    } else if (
      (m = line.match(
        /^!\[(.*?)\]\(\.\.\/media\/([^\s)]+)(?: "((?:[^"\\]|\\.)*)")?\)$/,
      ))
    ) {
      const img = images(m[2]);
      blocks.push({
        _type: imageType,
        _key: key("i"),
        alt: m[1],
        ...(m[3] ? { caption: m[3].replace(/\\"/g, '"') } : {}),
        asset: img,
      });
      i++;
    } else {
      const para = [line];
      i++;
      while (i < lines.length && !isStart(lines[i])) para.push(lines[i++]);
      blocks.push(textBlock(para.join("\n")));
    }
  }
  return blocks;
}

const ptText = (blocks) =>
  blocks
    .filter((b) => b._type === "block")
    .map((b) => b.children.map((c) => c.text).join(""))
    .join("\n\n");
const tableText = (blocks) =>
  blocks
    .filter((b) => b._type === "table")
    .flatMap((b) => b.rows.flatMap((r) => r.cells))
    .join(" ");

// ---------- images ----------
const imageCache = new Map();
const jobs = [];
function mediaRef(file) {
  if (imageCache.has(file)) return imageCache.get(file);
  const src = path.join(VAULT, "media", file);
  if (!fs.existsSync(src)) throw Error(`missing media: ${file}`);
  const dims = file.match(/-(\d+)x(\d+)\.\w+$/);
  if (!dims) throw Error(`media name without size: ${file}`);
  const [width, height] = [Number(dims[1]), Number(dims[2])];
  const stem = file.replace(/\.\w+$/, "");
  const ref = {
    _id: stem,
    url: `/media/${stem}`,
    metadata: { dimensions: { width, height, aspectRatio: width / height } },
  };
  imageCache.set(file, ref);
  jobs.push({ src, stem });
  return ref;
}
function imageField(meta, type = "image") {
  if (!meta.thumbnail) throw Error(`no thumbnail: ${meta.slug}`);
  return {
    _type: type,
    alt: meta.thumbnailAlt ?? "",
    ...(meta.thumbnailCaption ? { caption: meta.thumbnailCaption } : {}),
    asset: mediaRef(meta.thumbnail.replace(/^\.\.\/media\//, "")),
  };
}

// ---------- read vault ----------
const mapMd = fs.readFileSync(path.join(VAULT, "분류 지도.md"), "utf8");
const cats = JSON.parse(mapMd.match(/```json\n([\s\S]*?)\n```/)[1]);
const catBySlug = Object.fromEntries(cats.map((c) => [c.slug, c]));
const problems = [];

const knowledge = [];
const aiUpdates = [];
const slugs = new Set();
for (const name of fs.readdirSync(path.join(VAULT, "글")).sort()) {
  if (!name.endsWith(".md")) continue;
  const { meta, body } = readNote(path.join(VAULT, "글", name));
  // Keys only need to be unique within a piece; counting per piece keeps every
  // other piece's JSON unchanged when a note is added or renamed.
  keyN = 0;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug ?? ""))
    throw Error(`bad slug in ${name}`);
  const k = `${meta.kind}:${meta.slug}`;
  if (slugs.has(k)) throw Error(`duplicate slug ${k}`);
  slugs.add(k);
  const common = {
    _id: meta.id,
    title: meta.title,
    summary: meta.summary ?? "",
    slug: meta.slug,
    publishedAt: meta.published,
    updatedAt: meta.updated ?? meta.published,
  };
  if (meta.kind === "knowledge") {
    const blocks = parseBody(body, mediaRef, "bodyImage");
    // Every piece sits in exactly one category from the map, with at most
    // three of that category's tags. Anything else stops the build.
    const cat = catBySlug[meta.category];
    const tags = meta.tags ?? [];
    if (!cat)
      problems.push(
        `${name}: category "${meta.category ?? ""}" is not in the map`,
      );
    else {
      if (tags.length > 3) problems.push(`${name}: more than 3 tags`);
      for (const t of tags)
        if (!cat.tags.includes(t))
          problems.push(`${name}: tag "${t}" is not allowed in ${cat.slug}`);
    }
    knowledge.push({
      ...common,
      category: cat?.title,
      categorySlug: cat?.slug,
      layer: cat?.layer,
      tags,
      keywords: meta.keywords ?? [],
      thumbnail: imageField(meta),
      bodyText: `${ptText(blocks)} ${tableText(blocks)}`,
      body: blocks,
    });
  } else if (meta.kind === "ai-update") {
    const parts = body.split(/\n%% (changes|possibilities) %%\n/);
    const blocks = parseBody(parts[0], mediaRef, "relatedImage");
    const changes = parseBody(parts[2] ?? "", mediaRef, "relatedImage");
    const possibilities = parseBody(parts[4] ?? "", mediaRef, "relatedImage");
    aiUpdates.push({
      ...common,
      thumbnail: imageField(meta),
      bodyText: `${ptText(blocks)} ${ptText(changes)} ${ptText(possibilities)}`,
      body: blocks,
      changes,
      possibilities,
      officialLink: meta.officialLink ?? "",
      officialLinkLabel: meta.officialLinkLabel ?? "",
    });
  } else throw Error(`unknown kind in ${name}`);
}
if (problems.length) {
  console.error(
    `Not published — fix these in the vault:\n- ${problems.join("\n- ")}`,
  );
  process.exit(1);
}
const byDate = (a, b) =>
  b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug);
knowledge.sort(byDate);
aiUpdates.sort(byDate);

// ---------- write ----------
fs.mkdirSync(OUT, { recursive: true });
// Write in the repo's Prettier style, so a run with no content change leaves git clean.
const write = async (f, v) => {
  const file = path.join(OUT, f);
  const options = (await prettier.resolveConfig(file)) ?? {};
  const text = await prettier.format(JSON.stringify(v), {
    ...options,
    filepath: file,
  });
  fs.writeFileSync(file, text);
};
await write("knowledge.json", knowledge);
await write("ai-update.json", aiUpdates);
await write(
  "categories.json",
  cats.map(({ slug, layer, title, description }) => ({
    slug,
    layer,
    title,
    description,
  })),
);

// Each image: <stem>-640.webp (cards), <stem>-1600.webp (pages), <stem>-og.jpg (1200x630 share).
fs.mkdirSync(MEDIA_OUT, { recursive: true });
const wanted = new Set();
let made = 0;
for (const { src, stem } of jobs) {
  const outs = [
    [
      `${stem}-640.webp`,
      (s) =>
        s
          .resize({ width: 640, withoutEnlargement: true })
          .webp({ quality: 80 }),
    ],
    [
      `${stem}-1600.webp`,
      (s) =>
        s
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 82 }),
    ],
    [
      `${stem}-og.jpg`,
      (s) => s.resize(1200, 630, { fit: "cover" }).jpeg({ quality: 84 }),
    ],
  ];
  const srcTime = fs.statSync(src).mtimeMs;
  for (const [name, fn] of outs) {
    wanted.add(name);
    const dest = path.join(MEDIA_OUT, name);
    if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs >= srcTime) continue;
    await fn(sharp(src)).toFile(dest);
    made++;
  }
}
for (const f of fs.readdirSync(MEDIA_OUT))
  if (!wanted.has(f)) fs.rmSync(path.join(MEDIA_OUT, f));

const digest = createHash("sha256")
  .update(JSON.stringify([knowledge, aiUpdates]))
  .digest("hex")
  .slice(0, 12);
console.log(
  `dechive.dev from vault: ${knowledge.length} Knowledge, ${aiUpdates.length} AI Updates, ` +
    `${jobs.length} images (${made} files made) · content ${digest}`,
);
