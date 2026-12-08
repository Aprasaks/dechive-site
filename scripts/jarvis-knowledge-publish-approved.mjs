import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { getCliClient } from "sanity/cli";

import { submitIndexNow } from "./indexnow.mjs";

// Only a revision-bound owner approval delivered by the paired Mac may invoke publish.
const args = process.argv.slice(2).filter((x) => x !== "--");
const opt = (k) => args[args.indexOf(k) + 1];
const slug = opt("--slug"),
  rev = opt("--rev"),
  mode = opt("--mode");
const fail = (m) => {
  throw new Error(m);
};
if (
  !["check", "publish"].includes(mode) ||
  !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || "") ||
  !/^[A-Za-z0-9_-]{1,128}$/.test(rev || "")
)
  fail("Invalid exact approval");
const root = fs.realpathSync(
  path.join(os.homedir(), ".jarvis-lab/knowledge-pilot/runs"),
);
const id = "drafts.knowledge-" + slug,
  publicId = id.slice(7);
// 2026-12-08: EIDIS Knowledge 작업대 묶음도 (569 목록 없이 각자 승인 · 목차 순서 검사 없음)
let deskRoot = null;
try {
  deskRoot = fs.realpathSync(
    path.join(os.homedir(), ".jarvis-lab/knowledge-desk/packages"),
  );
} catch {}
const entries = [root, deskRoot]
  .filter(Boolean)
  .flatMap((base) =>
    fs
      .readdirSync(base, { withFileTypes: true })
      .map((entry) => ({ base, entry })),
  );
const matches = [];
for (const { base, entry } of entries) {
  if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
  const dir = path.join(base, entry.name);
  const read = (name) => {
    const f = path.join(dir, name),
      stat = fs.lstatSync(f);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 25_000_000)
      fail("Invalid artifact");
    return fs.readFileSync(f);
  };
  try {
    const receipt = JSON.parse(read("sanity-stage.json"));
    if (
      receipt.id !== id ||
      receipt.rev !== rev ||
      receipt.slug !== slug ||
      receipt.status !== "review" ||
      receipt.humanVerified !== false
    )
      continue;
    const h = crypto.createHash("sha256");
    for (const name of ["article.md", "cover.png", "body-01.png", "report.md"])
      h.update(name + "\0").update(read(name));
    if (h.digest("hex") !== receipt.digest) fail("Artifact digest changed");
    matches.push({ receipt, dir });
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
}
if (matches.length !== 1) fail("Exact staged receipt required");
const { receipt, dir } = matches[0];
const client = getCliClient({ apiVersion: "2025-08-15" }).withConfig({
  useCdn: false,
  perspective: "raw",
});
if (
  client.config().projectId !== "5e2ms6sb" ||
  client.config().dataset !== "production"
)
  fail("Wrong target");
const query =
  '*[_type=="knowledge" && (slug.current==$slug || _id==$id || _id==$publicId)]';
const docs = await client.fetch(query, { slug, id, publicId });
const draft = docs.find((d) => d._id === id),
  pub = docs.find((d) => d._id === publicId);
const validPublic = (d) =>
  d?._id === publicId &&
  d.status === "published" &&
  d.humanVerified === true &&
  d.slug?.current === slug;
if (docs.length === 1 && validPublic(pub)) {
  console.log("ALREADY_PUBLIC");
} else {
  if (
    docs.length !== 1 ||
    !draft ||
    draft._rev !== rev ||
    draft.status !== "review" ||
    draft.humanVerified !== false ||
    draft.slug?.current !== slug ||
    draft.thumbnail?.asset?._ref !== receipt.assets["cover.png"] ||
    draft.body?.filter((b) => b._type === "bodyImage").length !== 1 ||
    draft.body.find((b) => b._type === "bodyImage").asset?._ref !==
      receipt.assets["body-01.png"]
  )
    fail("Draft changed or conflict");
  if (mode === "check") {
    console.log("EXACT_DRAFT_READY");
    process.exit(0);
  }
  // 2026-12-08 DECHIVE "569개의 주제를 다 없애": 목차 순서 검사(EARLIER_REVIEW_PENDING)는 없앴다.
  // Knowledge는 이제 글마다 따로 승인한다. 승인한 원고 버전(rev)·그림 해시 검사는 위에서 그대로 한다.
  const { _id, _rev, _createdAt, _updatedAt, ...fields } = draft;
  const publishedAt = new Date().toISOString();
  // Revision precondition and create (never replace) in one transaction.
  await client
    .transaction()
    .patch(id, (p) =>
      p.ifRevisionId(rev).set({ status: "published", humanVerified: true }),
    )
    .create({
      ...fields,
      _id: publicId,
      status: "published",
      humanVerified: true,
      publishedAt,
    })
    .delete(id)
    .commit({ visibility: "sync" });
}
const result = await client.getDocument(publicId);
if (!validPublic(result) || (await client.getDocument(id)))
  fail("Public CMS readback failed");
if (mode === "check") process.exit(0);
try {
  const record = {
    slug,
    approvedRevision: rev,
    publicRevision: result._rev,
    publishedAt: result.publishedAt,
    confirmedAt: new Date().toISOString(),
    approvalSource: "paired-iPhone",
  };
  fs.writeFileSync(
    path.join(dir, "sanity-publish.json"),
    JSON.stringify(record, null, 2) + "\n",
    { flag: "wx", mode: 0o600 },
  );
} catch (e) {
  if (e.code !== "EEXIST") console.error("Local receipt save failed");
}
console.log("CMS_PUBLIC_CONFIRMED");
const link = "https://dechive.dev/knowledge/" + slug;
try {
  const r = await fetch(link, {
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  const html = await r.text();
  if (
    r.ok &&
    html.includes(result.title) &&
    !html.includes("NEXT_HTTP_ERROR_FALLBACK;404")
  ) {
    console.log("SITE_PUBLIC_CONFIRMED");
    // 2026-12-04: 검색엔진(IndexNow: Bing·Naver)에 새 글 주소를 바로 알린다. 실패해도 발행 결과는 그대로.
    const ping = await submitIndexNow([link, "https://dechive.dev/knowledge"]);
    console.log("INDEXNOW " + (ping.ok ? "OK" : "SKIPPED") + " " + ping.status);
    process.exit(0);
  }
} catch {}
console.log("SITE_NOT_CONFIRMED");
process.exit(3);
