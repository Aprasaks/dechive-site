// 2026-12-04 AI Update 승인 발행. 맥에 짝지은 아이폰의 승인(slug + 초안 리비전)으로만 실행된다.
// 사용: sanity exec scripts/jarvis-ai-update-publish-approved.mjs --with-user-token -- --mode check|publish --slug <slug> --rev <rev>
// 종료 코드: 0 사이트 확인 · 3 CMS만 확인(사이트 반영 대기) · 그 밖 실패
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getCliClient } from "sanity/cli";

import { submitIndexNow } from "./indexnow.mjs";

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
  path.join(os.homedir(), ".jarvis-lab/ai-update/runs"),
);
const id = "drafts.ai-update-" + slug,
  publicId = id.slice(7);
const matches = [];
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (
    !entry.isDirectory() ||
    entry.isSymbolicLink() ||
    !entry.name.endsWith("-" + slug)
  )
    continue;
  const dir = path.join(root, entry.name);
  try {
    const receipt = JSON.parse(
      fs.readFileSync(path.join(dir, "sanity-stage.json"), "utf8"),
    );
    if (
      receipt.id === id &&
      receipt.rev === rev &&
      receipt.slug === slug &&
      receipt.kind === "aiUpdate"
    )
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
const docs = await client.fetch(
  '*[_type=="aiUpdate" && (slug.current==$slug || _id==$id || _id==$publicId)]',
  { slug, id, publicId },
);
const draft = docs.find((d) => d._id === id),
  pub = docs.find((d) => d._id === publicId);
const validPublic = (d) =>
  d?._id === publicId && d.status === "published" && d.slug?.current === slug;
if (docs.length === 1 && validPublic(pub)) {
  console.log("ALREADY_PUBLIC");
} else {
  if (
    docs.length !== 1 ||
    !draft ||
    draft._rev !== rev ||
    draft.status !== "draft" ||
    draft.slug?.current !== slug ||
    draft.thumbnail?.asset?._ref !== receipt.assets["cover.png"]
  )
    fail("Draft changed or conflict");
  if (mode === "check") {
    console.log("EXACT_DRAFT_READY");
    process.exit(0);
  }
  const { _id, _rev, _createdAt, _updatedAt, ...fields } = draft;
  // 표시 시간은 원고의 기록 날짜 낮 12:00 KST 그대로 둔다 (AGENTS.md)
  await client
    .transaction()
    .patch(id, (p) => p.ifRevisionId(rev).set({ status: "published" }))
    .create({ ...fields, _id: publicId, status: "published" })
    .delete(id)
    .commit({ visibility: "sync" });
}
const result = await client.getDocument(publicId);
if (!validPublic(result) || (await client.getDocument(id)))
  fail("Public CMS readback failed");
if (mode === "check") process.exit(0);
try {
  fs.writeFileSync(
    path.join(dir, "sanity-publish.json"),
    JSON.stringify(
      {
        slug,
        approvedRevision: rev,
        publicRevision: result._rev,
        publishedAt: result.publishedAt,
        confirmedAt: new Date().toISOString(),
        approvalSource: "paired-iPhone",
      },
      null,
      2,
    ) + "\n",
    { flag: "wx", mode: 0o600 },
  );
} catch (e) {
  if (e.code !== "EEXIST") console.error("Local receipt save failed");
}
console.log("CMS_PUBLIC_CONFIRMED");
const link = "https://dechive.dev/ai-update/" + slug;
// 목록·상세는 60초마다 새로 그린다. 최대 2분 기다리며 확인한다.
for (let attempt = 0; attempt < 8; attempt++) {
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
      const ping = await submitIndexNow([
        link,
        "https://dechive.dev/ai-update",
      ]);
      console.log(
        "INDEXNOW " + (ping.ok ? "OK" : "SKIPPED") + " " + ping.status,
      );
      process.exit(0);
    }
  } catch {}
  await new Promise((r) => setTimeout(r, 15000));
}
console.log("SITE_NOT_CONFIRMED");
process.exit(3);
