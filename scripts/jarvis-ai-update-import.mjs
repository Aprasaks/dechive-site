// 2026-12-04 AI Update 검토 등록 (초안 전용). 공개하지 않는다: status "draft" 초안만 만든다.
// 이디스가 레터 레이더(briefs.json)에서 고른 소식을 claude -p로 쓴 실행 폴더를 받아 Sanity 초안으로 올린다.
// 공개는 DECHIVE가 아이폰에서 승인한 뒤 scripts/jarvis-ai-update-publish-approved.mjs가 한다.
// 사용: sanity exec scripts/jarvis-ai-update-import.mjs --with-user-token -- --run-dir <dir> --mode check|stage
//
// 실행 폴더 (~/.jarvis-lab/ai-update/runs/<YYYY-MM-DD>-<slug>/):
//   update.md   YAML 머리말(title, summary, slug, date, official_link, official_link_label,
//               cover{file, alt, caption}, images[{file, alt, caption}]) + 본문.
//               본문은 "# 상세 내용", "# 무엇이 바뀌는가", "# 이 변화로 무엇을 할 수 있는가" 세 덩어리.
//   cover.*     공식 이미지 또는 실제 화면 캡처 (webp/png/jpg)
//   report.md   "official source check: pass", "final package status: ready" 두 줄 필수
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import MarkdownIt from "markdown-it";
import YAML from "yaml";
import sharp from "sharp";
import { getCliClient } from "sanity/cli";

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });
const fail = (message) => {
  throw new Error(message);
};
const log = (event, data = {}) =>
  console.log(JSON.stringify({ event, ...data }));
const argv = process.argv.slice(2).filter((arg) => arg !== "--");
const option = (name) => {
  const i = argv.indexOf(name);
  if (i < 0 || !argv[i + 1]) fail("Missing " + name);
  return argv[i + 1];
};
const mode = option("--mode");
if (!["check", "stage"].includes(mode))
  fail("Only check and stage are supported");
const root = fs.realpathSync(
  path.join(os.homedir(), ".jarvis-lab/ai-update/runs"),
);
const dir = fs.realpathSync(option("--run-dir"));
if (path.dirname(dir) !== root)
  fail("Run directory must be a direct child of the AI Update runs folder");
const read = (name) => {
  if (path.basename(name) !== name) fail("Invalid filename");
  const p = path.join(dir, name);
  const st = fs.lstatSync(p);
  if (!st.isFile() || st.isSymbolicLink() || st.size < 1 || st.size > 25e6)
    fail("Invalid artifact: " + name);
  return fs.readFileSync(p);
};
const str = (v, label, min, max) => {
  if (
    typeof v !== "string" ||
    v.trim() !== v ||
    v.length < min ||
    v.length > max
  )
    fail("Invalid " + label);
  return v;
};

const reviewLines = read("report.md")
  .toString("utf8")
  .split(/\r?\n/)
  .map((s) => s.trim());
for (const line of [
  "official source check: pass",
  "final package status: ready",
]) {
  const prefix = line.split(":")[0] + ":";
  if (reviewLines.filter((s) => s.startsWith(prefix)).join("\n") !== line)
    fail("Missing or failed review: " + prefix);
}
const raw = read("update.md").toString("utf8");
const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]+)$/);
if (!match) fail("YAML frontmatter required");
const meta = YAML.parse(match[1], { uniqueKeys: true });
const title = str(meta.title, "title", 2, 120);
const summary = str(meta.summary, "summary", 20, 240);
const slug = str(meta.slug, "slug", 3, 96);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail("Invalid slug");
if (path.basename(dir) !== String(meta.date) + "-" + slug)
  fail("Run folder must be <date>-<slug>");
const date = str(String(meta.date), "date", 10, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("Invalid date");
const officialLink = str(meta.official_link, "official_link", 12, 400);
if (!/^https:\/\//.test(officialLink)) fail("official_link must be https");
const officialLinkLabel = str(
  meta.official_link_label,
  "official_link_label",
  2,
  60,
);
// 표시 시간은 언제나 그날 낮 12:00 KST (AGENTS.md)
const publishedAt = date + "T03:00:00.000Z";

// 그림: 모두 1672x941 PNG로 맞춘다 (사이트·아이폰 미리보기와 같은 규격)
const images = new Map();
const imageMeta = [
  meta.cover,
  ...(Array.isArray(meta.images) ? meta.images : []),
];
if (!meta.cover?.file) fail("Cover required");
if (imageMeta.length > 4) fail("Too many images");
for (const item of imageMeta) {
  const name = str(item?.file, "image file", 5, 60);
  if (!/^[a-z0-9-]+\.(webp|png|jpg|jpeg)$/.test(name))
    fail("Invalid image name: " + name);
  str(item.alt, name + " ALT", 5, 150);
  str(item.caption, name + " caption", 1, 200);
  const input = read(name);
  const info = await sharp(input, { failOn: "none" }).metadata();
  if (!info.width || info.width < 600 || info.height < 300)
    fail("Image too small: " + name);
  const buffer = await sharp(input, { failOn: "none" })
    .rotate()
    .resize(1672, 941, { fit: "cover", position: "attention" })
    .png()
    .toBuffer();
  images.set(name, { buffer, alt: item.alt, caption: item.caption });
}
const hash = crypto.createHash("sha256");
hash
  .update("update.md\0")
  .update(raw)
  .update("report.md\0")
  .update(read("report.md"));
for (const [name, image] of images)
  hash.update(name + "\0").update(image.buffer);
const digest = hash.digest("hex");

let sequence = 0;
const key = (prefix) => prefix + String(++sequence).padStart(5, "0");
const linkURL = (url) => {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password)
    fail("Unsupported link URL");
  return url;
};
function inline(token) {
  if (!token || token.type !== "inline") fail("Missing inline content");
  const children = [],
    markDefs = [],
    active = [];
  const span = (text, marks = active) =>
    children.push({ _key: key("s"), _type: "span", text, marks: [...marks] });
  for (const t of token.children ?? []) {
    switch (t.type) {
      case "text":
        span(t.content);
        break;
      case "softbreak":
      case "hardbreak":
        span("\n");
        break;
      case "code_inline":
        span(t.content, [...active, "code"]);
        break;
      case "strong_open":
        active.push("strong");
        break;
      case "em_open":
        active.push("em");
        break;
      case "strong_close":
        if (active.pop() !== "strong") fail("Unbalanced strong");
        break;
      case "em_close":
        if (active.pop() !== "em") fail("Unbalanced emphasis");
        break;
      case "link_open": {
        const id = key("l");
        markDefs.push({
          _key: id,
          _type: "link",
          href: linkURL(t.attrGet("href")),
          openInNewTab: true,
        });
        active.push(id);
        break;
      }
      case "link_close":
        if (!active.pop()?.startsWith("l")) fail("Unbalanced link");
        break;
      default:
        fail("Unsupported inline: " + t.type);
    }
  }
  if (active.length) fail("Unbalanced inline marks");
  return { children, markDefs };
}
const block = (t, style = "normal", listItem) => ({
  _key: key("b"),
  _type: "block",
  style,
  ...inline(t),
  ...(listItem ? { listItem, level: 1 } : {}),
});
const usedImages = new Set();
function blocks(source, allowImages) {
  const out = [];
  const tokens = md.parse(source, {});
  let list = null,
    skipCaption = null;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    switch (t.type) {
      case "heading_open":
        if (!["h2", "h3"].includes(t.tag))
          fail("Unsupported heading: " + t.tag);
        out.push(block(tokens[++i], t.tag));
        if (tokens[++i]?.type !== "heading_close") fail("Invalid heading");
        break;
      case "paragraph_open": {
        const p = tokens[++i];
        if (tokens[++i]?.type !== "paragraph_close") fail("Invalid paragraph");
        const kids = p.children ?? [];
        if (kids.length === 1 && kids[0].type === "image") {
          const name = kids[0].attrGet("src");
          const image = images.get(name);
          if (
            !allowImages ||
            !image ||
            name === meta.cover.file ||
            kids[0].content !== image.alt
          )
            fail("Image path or ALT mismatch: " + name);
          if (usedImages.has(name)) fail("Duplicate image: " + name);
          usedImages.add(name);
          out.push({
            _key: key("im"),
            _type: "relatedImage",
            alt: image.alt,
            caption: image.caption,
            asset: { _type: "reference", _ref: "PENDING:" + name },
          });
          skipCaption = image.caption;
        } else if (skipCaption !== null) {
          if (p.content !== "*" + skipCaption + "*")
            fail("Image caption mismatch");
          skipCaption = null;
        } else {
          out.push(block(p, "normal", list));
        }
        break;
      }
      case "blockquote_open": {
        for (
          ++i;
          i < tokens.length && tokens[i].type !== "blockquote_close";
          i++
        )
          if (tokens[i].type === "inline")
            out.push(block(tokens[i], "blockquote"));
        break;
      }
      case "bullet_list_open":
      case "ordered_list_open":
        if (list) fail("Nested list unsupported");
        list = t.type === "bullet_list_open" ? "bullet" : "number";
        break;
      case "bullet_list_close":
      case "ordered_list_close":
        list = null;
        break;
      case "list_item_open":
      case "list_item_close":
        break;
      default:
        fail("Unsupported block: " + t.type);
    }
  }
  if (skipCaption !== null) fail("Missing image caption");
  if (!out.length) fail("Empty section");
  return out;
}
// 세 덩어리로 나눈다
const SECTIONS = [
  "상세 내용",
  "무엇이 바뀌는가",
  "이 변화로 무엇을 할 수 있는가",
];
const parts = match[2].split(/^# (.+)$/m);
if (parts[0].trim()) fail("Text before the first section");
const sections = new Map();
for (let i = 1; i < parts.length; i += 2) {
  const name = parts[i].trim();
  if (!SECTIONS.includes(name) || sections.has(name))
    fail("Unknown or repeated section: " + name);
  sections.set(name, parts[i + 1]);
}
if (sections.size !== 3) fail("All three sections are required");
const body = blocks(sections.get("상세 내용"), true);
const changes = blocks(sections.get("무엇이 바뀌는가"), false);
const possibilities = blocks(
  sections.get("이 변화로 무엇을 할 수 있는가"),
  false,
);
if (usedImages.size !== images.size - 1)
  fail("Every extra image must appear in the body");
const linkCount = [...body, ...changes, ...possibilities].reduce(
  (n, b) => n + (b.markDefs?.length ?? 0),
  0,
);
log("LOCAL_VALIDATED", {
  slug,
  title,
  date,
  counts: {
    body: body.length,
    changes: changes.length,
    possibilities: possibilities.length,
    images: images.size,
    links: linkCount,
  },
  digest,
});
if (mode === "check") process.exit(0);

const client = getCliClient({ apiVersion: "2025-08-15" }).withConfig({
  useCdn: false,
  perspective: "raw",
});
if (
  client.config().projectId !== "5e2ms6sb" ||
  client.config().dataset !== "production"
)
  fail("Unexpected Sanity target");
const id = "drafts.ai-update-" + slug;
const conflictQuery =
  '*[_type=="aiUpdate" && (slug.current==$slug || _id==$id || _id==$publishedId)]{_id,status}';
const params = { slug, id, publishedId: id.slice(7) };
const existing = await client.fetch(conflictQuery, params);
const receiptFile = path.join(dir, "sanity-stage.json");
if (existing.length) {
  if (
    existing.length === 1 &&
    existing[0]._id === id &&
    fs.existsSync(receiptFile)
  ) {
    const receipt = JSON.parse(fs.readFileSync(receiptFile, "utf8"));
    const actual = await client.getDocument(id);
    if (
      receipt.id === id &&
      receipt.digest === digest &&
      receipt.rev === actual?._rev
    ) {
      log("ALREADY_STAGED", { id, digest, rev: receipt.rev });
      process.exit(0);
    }
  }
  fail(
    "Existing AI Update slug/ID; no overwrite performed: " +
      existing.map((d) => d._id).join(", "),
  );
}
const assetRefs = new Map();
for (const [name, image] of images) {
  const asset = await client.assets.upload("image", image.buffer, {
    filename: slug + "-" + name.replace(/\.\w+$/, ".png"),
    contentType: "image/png",
  });
  if (!asset?._id?.startsWith("image-")) fail("Asset upload missing ID");
  assetRefs.set(name, asset._id);
  log("ASSET_UPLOADED", { name, id: asset._id });
}
for (const b of body)
  if (b._type === "relatedImage")
    b.asset._ref = assetRefs.get(b.asset._ref.slice("PENDING:".length));
const document = {
  _id: id,
  _type: "aiUpdate",
  title,
  summary,
  slug: { _type: "slug", current: slug },
  thumbnail: {
    _type: "image",
    alt: meta.cover.alt,
    caption: meta.cover.caption,
    asset: { _type: "reference", _ref: assetRefs.get(meta.cover.file) },
  },
  body,
  changes,
  possibilities,
  officialLink,
  officialLinkLabel,
  publishedAt,
  status: "draft",
};
if ((await client.fetch(conflictQuery, params)).length)
  fail("Conflict appeared; stopped before document create");
await client.create(document, { visibility: "sync" });
const actual = await client.getDocument(id);
if (!actual || actual.status !== "draft" || actual.slug?.current !== slug)
  fail("Draft readback failed");
const assets = Object.fromEntries(
  [...assetRefs].map(([name, ref]) => [
    name === meta.cover.file ? "cover.png" : name.replace(/\.\w+$/, ".png"),
    ref,
  ]),
);
const receipt = {
  id,
  rev: actual._rev,
  slug,
  title,
  digest,
  status: "draft",
  kind: "aiUpdate",
  date,
  assets,
  checkedAt: new Date().toISOString(),
  public: false,
};
fs.writeFileSync(receiptFile, JSON.stringify(receipt, null, 2) + "\n", {
  mode: 0o600,
});
log("STAGED", { id, rev: actual._rev, digest });
