// Explicit draft-only importer. Never publish or assert human verification.
// Usage: sanity exec scripts/jarvis-knowledge-import.mjs --with-user-token -- --run-dir <dir> --mode check|stage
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
  path.join(os.homedir(), ".jarvis-lab/knowledge-pilot/runs"),
);
// 2026-12-08: 569 목록을 없앴다. 수집실 Knowledge 칸에서 만든 묶음(EIDIS Knowledge 작업대)도 받는다.
const deskRoot = (() => {
  try {
    return fs.realpathSync(
      path.join(os.homedir(), ".jarvis-lab/knowledge-desk/packages"),
    );
  } catch {
    return null;
  }
})();
const dir = fs.realpathSync(option("--run-dir"));
const isDesk = deskRoot !== null && path.dirname(dir) === deskRoot;
if (path.dirname(dir) !== root && !isDesk)
  fail("Run directory must be a direct child of the approved runs folder");
const read = (name) => {
  if (path.basename(name) !== name) fail("Invalid filename");
  const p = path.join(dir, name);
  const st = fs.lstatSync(p);
  if (
    !st.isFile() ||
    st.isSymbolicLink() ||
    st.size < 1 ||
    st.size > 25_000_000
  )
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
const requiredReview = [
  "cover.png visual check: pass",
  "body-01.png explanatory check: pass",
  "final package status: ready",
];
const reviewLines = read("report.md")
  .toString("utf8")
  .split(/\r?\n/)
  .map((s) => s.trim());
for (const line of requiredReview) {
  const prefix = line.split(":")[0] + ":";
  if (reviewLines.filter((s) => s.startsWith(prefix)).join("\n") !== line)
    fail("Missing or failed review: " + prefix);
}
const article = read("article.md");
const match = article
  .toString("utf8")
  .match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]+)$/);
if (!match) fail("YAML frontmatter required");
const meta = YAML.parse(match[1], { uniqueKeys: true });
const title = str(meta.title, "title", 2, 100);
const summary = str(meta.summary, "summary", 20, 240);
let slug = str(meta.slug, "slug", 1, 96);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail("Invalid slug");
let category = str(meta.category, "category", 2, 100);
// For scheduled work, validate the intended topic against the trusted catalog.
const jobFile = path.join(dir, "job.json");
if (isDesk) {
  // 작업대 묶음: job.json(겹침 판단에서 정한 slug·분류)이 기준. 승인 대기 상태인 묶음만.
  const job = JSON.parse(read("job.json").toString("utf8"));
  const deskMeta = JSON.parse(read("meta.json").toString("utf8"));
  if (
    typeof deskMeta.state !== "string" ||
    !deskMeta.state.startsWith("승인 대기")
  )
    fail("Desk package is not waiting for approval");
  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(job.slug || "") ||
    deskMeta.slug !== job.slug
  )
    fail("Desk job identity mismatch");
  if (slug !== job.slug) {
    console.error(
      `slug fixed from job: ${JSON.stringify(slug)} -> ${JSON.stringify(job.slug)}`,
    );
    slug = job.slug;
  }
  if (category !== job.category) {
    console.error(
      `category fixed from job: ${JSON.stringify(category)} -> ${JSON.stringify(job.category)}`,
    );
    category = str(job.category, "category", 2, 100);
  }
} else if (fs.existsSync(jobFile)) {
  const job = JSON.parse(read("job.json").toString("utf8"));
  const catalog = JSON.parse(
    fs.readFileSync(
      path.join(path.dirname(root), "catalog/topics.json"),
      "utf8",
    ),
  );
  // 2026-12-03: DECHIVE가 "추가해"로 승인한 새 주제(catalog/additions.json, 코드가 정해진 것)도 받는다.
  let additions = [];
  try {
    additions = JSON.parse(
      fs.readFileSync(
        path.join(path.dirname(root), "catalog/additions.json"),
        "utf8",
      ),
    ).additions;
  } catch (e) {
    if (e.code !== "ENOENT") fail("Invalid additions catalog");
  }
  const added = (Array.isArray(additions) ? additions : []).find(
    (a) =>
      a &&
      a.code === job.code &&
      /^K[0-9]{2}-[0-9]{2}$/.test(a.code) &&
      !catalog.topics.some((t) => t.code === a.code) &&
      catalog.topics.some((t) => t.category === a.category),
  );
  const topic =
    catalog.topics.find((t) => t.code === job.code) ??
    (added && {
      code: added.code,
      title: added.title,
      category: added.category,
    });
  // 2026-12-05: 글쓴이가 frontmatter 분류를 한 글자 틀리게 옮겨("수학"→"후학") 등록이 멈췄다.
  // 분류·slug는 본문이 아니라 신뢰하는 카탈로그 값이므로, 작업 지시와 카탈로그가 서로 맞으면 카탈로그 값을 쓴다.
  if (topic && job.category === topic.category && category !== topic.category) {
    console.error(
      `category fixed from catalog: ${JSON.stringify(category)} -> ${JSON.stringify(topic.category)}`,
    );
    category = topic.category;
  }
  const trustedSlug =
    topic && (topic.slug || "knowledge-" + topic.code.toLowerCase());
  if (topic && job.slug === trustedSlug && slug !== trustedSlug) {
    console.error(
      `slug fixed from catalog: ${JSON.stringify(slug)} -> ${JSON.stringify(trustedSlug)}`,
    );
    slug = trustedSlug;
  }
  if (
    !topic ||
    !path.basename(dir).startsWith(topic.code + "-") ||
    slug !== (topic.slug || "knowledge-" + topic.code.toLowerCase()) ||
    job.slug !== slug ||
    job.category !== category ||
    topic.category !== category ||
    job.title !== topic.title
  )
    fail("Scheduled topic identity mismatch");
} else if (
  !path.basename(dir).startsWith("K03-06-") ||
  slug !== "what-is-data-augmentation"
) {
  fail("Missing scheduled job manifest");
}

if (
  !Array.isArray(meta.keywords) ||
  meta.keywords.length > 8 ||
  new Set(meta.keywords).size !== meta.keywords.length
)
  fail("Invalid keywords");
for (const keyword of meta.keywords) str(keyword, "keyword", 1, 30);
if (meta.cover?.file !== "cover.png") fail("Unexpected cover");
if (
  !Array.isArray(meta.body_images) ||
  meta.body_images.length !== 1 ||
  meta.body_images[0]?.file !== "body-01.png"
)
  fail("Exactly one pilot body image required");
const imageMeta = [meta.cover, ...meta.body_images];
const images = new Map();
for (const item of imageMeta) {
  const name = item.file;
  str(item.alt, name + " ALT", 5, 150);
  str(item.caption, name + " caption", 1, 200);
  const buffer = read(name);
  const image = await sharp(buffer).metadata();
  if (image.format !== "png" || image.width !== 1672 || image.height !== 941)
    fail("Invalid PNG dimensions: " + name);
  images.set(name, { buffer, ...item });
}
const hash = crypto.createHash("sha256");
for (const name of ["article.md", "cover.png", "body-01.png", "report.md"])
  hash.update(name + "\0").update(read(name));
const digest = hash.digest("hex");

// Convert Markdown footnotes to visible numbered HTTPS links, preserving definitions.
// The site's Portable Text schema does not contain a dedicated footnote type.
let source = match[2];
const footnotes = new Map();
source = source.replace(/^\[\^([^\]]+)\]:\s*(.+)$/gm, (_, label, value) => {
  if (footnotes.has(label)) fail("Duplicate footnote: " + label);
  let links = [...value.matchAll(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g)];
  // 2026-12-04 K01-10: "출처 이름, https://..." 처럼 맨 주소로 쓴 각주도 받는다 → [출처 이름](https://...)
  if (links.length === 0) {
    const bare = value.match(/https:\/\/[^\s)<>]+/g) ?? [];
    if (bare.length === 1) {
      const url = bare[0].replace(/[.,;]+$/, "");
      const name =
        value
          .slice(0, value.indexOf(bare[0]))
          .replace(/[\s,:·-]+$/, "")
          .trim() || url;
      value = "[" + name + "](" + url + ")";
      links = [[value, name, url]];
    }
  }
  if (links.length !== 1)
    fail("Footnote must contain one official HTTPS link: " + label);
  footnotes.set(label, { number: footnotes.size + 1, value, url: links[0][2] });
  return "";
});
const seenFootnotes = new Set();
source = source.replace(/\[\^([^\]]+)\]/g, (_, label) => {
  const note = footnotes.get(label);
  if (!note) fail("Undefined footnote: " + label);
  seenFootnotes.add(label);
  return "[[" + note.number + "]](" + note.url + ")";
});
for (const [label, note] of footnotes) {
  if (!seenFootnotes.has(label)) fail("Unused footnote: " + label);
  source += "\n\n" + note.number + ". " + note.value;
}
let sequence = 0;
const key = (prefix) => prefix + String(++sequence).padStart(5, "0");
const body = [];
const imageCount = new Map();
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
const tokens = md.parse(source, {});
let list = null,
  skipCaption = null;
for (let i = 0; i < tokens.length; i++) {
  const t = tokens[i];
  switch (t.type) {
    case "heading_open": {
      if (!["h2", "h3"].includes(t.tag)) fail("Unsupported heading: " + t.tag);
      body.push(block(tokens[++i], t.tag));
      if (tokens[++i]?.type !== "heading_close") fail("Invalid heading");
      break;
    }
    case "paragraph_open": {
      const p = tokens[++i];
      if (tokens[++i]?.type !== "paragraph_close") fail("Invalid paragraph");
      const children = p.children ?? [];
      if (children.length === 1 && children[0].type === "image") {
        const name = children[0].attrGet("src");
        const image = images.get(name);
        if (!image || name === "cover.png" || children[0].content !== image.alt)
          fail("Image path or ALT mismatch: " + name);
        if (imageCount.has(name)) fail("Duplicate image: " + name);
        imageCount.set(name, 1);
        body.push({
          _key: key("im"),
          _type: "bodyImage",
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
        body.push(block(p, "normal", list));
      }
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
    case "table_open": {
      const rows = [];
      for (++i; i < tokens.length && tokens[i].type !== "table_close"; i++) {
        if (tokens[i].type === "tr_open")
          rows.push({ _key: key("r"), _type: "tableRow", cells: [] });
        if (["th_open", "td_open"].includes(tokens[i].type)) {
          const cell = tokens[++i];
          // 표 칸에는 글자와 `코드`만 (코드는 글자로 넣는다. 12/02 K03-19의 `C`·`gamma` 칸이 막혔다)
          if (
            cell.type !== "inline" ||
            (cell.children ?? []).some(
              (c) => !["text", "code_inline"].includes(c.type),
            )
          )
            fail("Unsupported table markup");
          rows
            .at(-1)
            .cells.push((cell.children ?? []).map((c) => c.content).join(""));
        }
      }
      if (
        rows.length < 2 ||
        rows.some((r) => r.cells.length !== rows[0].cells.length)
      )
        fail("Invalid table");
      body.push({ _key: key("tb"), _type: "table", rows });
      break;
    }
    default:
      fail("Unsupported block: " + t.type);
  }
}
if (
  skipCaption !== null ||
  imageCount.size !== meta.body_images.length ||
  !body.length
)
  fail("Missing body image or caption");
if (!footnotes.size) fail("No source footnotes");
const counts = Object.fromEntries(
  [...new Set(body.map((b) => b._type))].map((type) => [
    type,
    body.filter((b) => b._type === type).length,
  ]),
);
log("LOCAL_VALIDATED", {
  slug,
  title,
  category,
  counts,
  sources: footnotes.size,
  digest,
  humanVerified: false,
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
const id = "drafts.knowledge-" + slug;
const conflictQuery =
  '*[_type=="knowledge" && (slug.current==$slug || _id==$id || _id==$publishedId)]{_id,status,humanVerified}';
const params = { slug, id, publishedId: id.slice(7) };
const categoryMatches = await client.fetch(
  '*[_type=="knowledgeCategory" && title==$category && !(_id in path("drafts.**"))]{_id,title}',
  { category },
);
if (categoryMatches.length !== 1) fail("Category not unique or not found");
const existing = await client.fetch(conflictQuery, params);
const receiptFile = path.join(dir, "sanity-stage.json");
if (existing.length) {
  // Never overwrite an existing draft or public article.
  // Verify an exact prior receipt if this is a repeat of our own successful import.
  if (
    existing.length === 1 &&
    existing[0]._id === id &&
    existing[0].status === "review" &&
    existing[0].humanVerified === false &&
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
    "Existing Knowledge slug/ID; no overwrite performed: " +
      existing.map((d) => d._id).join(", "),
  );
}
log("CATEGORY_CONFIRMED", { id: categoryMatches[0]._id, category });
const assetRefs = new Map();
for (const [name, image] of images) {
  const asset = await client.assets.upload("image", image.buffer, {
    filename: slug + "-" + name,
    contentType: "image/png",
  });
  if (!asset?._id?.startsWith("image-")) fail("Asset upload missing ID");
  assetRefs.set(name, asset._id);
  log("ASSET_UPLOADED", { name, id: asset._id });
}
for (const b of body)
  if (b._type === "bodyImage")
    b.asset._ref = assetRefs.get(b.asset._ref.slice("PENDING:".length));
const document = {
  _id: id,
  _type: "knowledge",
  title,
  summary,
  slug: { _type: "slug", current: slug },
  category: { _type: "reference", _ref: categoryMatches[0]._id },
  keywords: meta.keywords,
  thumbnail: {
    _type: "image",
    alt: meta.cover.alt,
    caption: meta.cover.caption,
    asset: { _type: "reference", _ref: assetRefs.get("cover.png") },
  },
  body,
  status: "review",
  humanVerified: false,
};
// Recheck before the atomic create (not createOrReplace).
if ((await client.fetch(conflictQuery, params)).length)
  fail("Conflict appeared; stopped before document create");
const created = await client.create(document, { visibility: "sync" });
const actual = await client.getDocument(id);
const canonical = (v) =>
  Array.isArray(v)
    ? v.map(canonical)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, canonical(v[k])]),
        )
      : v;
for (const [field, value] of Object.entries(document)) {
  if (
    JSON.stringify(canonical(actual?.[field])) !==
    JSON.stringify(canonical(value))
  )
    fail("Readback mismatch: " + field);
}
if (await client.getDocument(params.publishedId))
  fail("Unexpected public document; stop");
for (const assetId of assetRefs.values()) {
  const asset = await client.getDocument(assetId);
  if (
    asset?.metadata?.dimensions?.width !== 1672 ||
    asset?.metadata?.dimensions?.height !== 941
  )
    fail("Uploaded image metadata mismatch");
}
const receipt = {
  id,
  rev: actual._rev,
  slug,
  digest,
  status: actual.status,
  humanVerified: actual.humanVerified,
  counts,
  sourceCount: footnotes.size,
  assets: Object.fromEntries(assetRefs),
  checkedAt: new Date().toISOString(),
  createdId: created._id,
  public: false,
};
fs.writeFileSync(receiptFile, JSON.stringify(receipt, null, 2) + "\n", {
  flag: "wx",
  mode: 0o600,
});
log("STAGED_READBACK_OK", receipt);
