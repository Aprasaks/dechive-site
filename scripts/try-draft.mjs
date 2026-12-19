#!/usr/bin/env node
// Try drafts as if they were published, without touching the vault's 글/ or the repo.
//
//   npm run try-draft -- <draft.md> [<draft.md> …]
//
// Copies the vault's 글/ and 분류 지도.md to a temp folder (media/ is linked), puts each
// draft in place of the published note with the same kind and slug (or adds it), then runs
// `npm run content` on that copy, `npm run build` and `npm run check`. Whatever happens,
// src/content and public/media are restored from git afterwards.
// DECHIVE_DEV_VAULT=<dir> overrides the vault folder, as in build-from-vault.mjs.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const VAULT =
  process.env.DECHIVE_DEV_VAULT ||
  path.join(
    os.homedir(),
    "Library/Mobile Documents/iCloud~md~obsidian/Documents/플랫폼/dechive.dev",
  );
const OUTPUTS = ["src/content", "public/media"];

const drafts = process.argv.slice(2);
if (!drafts.length) {
  console.error("usage: npm run try-draft -- <draft.md> [<draft.md> …]");
  process.exit(2);
}

const run = (cmd, args, env = {}) =>
  spawnSync(cmd, args, {
    stdio: "inherit",
    env: { ...process.env, ...env },
  }).status === 0;
const git = (...args) =>
  spawnSync("git", args, { encoding: "utf8" }).stdout ?? "";

if (git("status", "--porcelain", "--", ...OUTPUTS).trim()) {
  console.error(
    `${OUTPUTS.join(" and ")} have uncommitted changes; commit or restore them first.`,
  );
  process.exit(2);
}

const field = (text, key) =>
  text.match(new RegExp(`^${key}:\\s*"?([^"\\n]*)"?\\s*$`, "m"))?.[1];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dechive-try-"));
let ok = false;
try {
  fs.cpSync(path.join(VAULT, "글"), path.join(tmp, "글"), { recursive: true });
  fs.copyFileSync(
    path.join(VAULT, "분류 지도.md"),
    path.join(tmp, "분류 지도.md"),
  );
  fs.symlinkSync(path.join(VAULT, "media"), path.join(tmp, "media"));

  const notes = path.join(tmp, "글");
  for (const draft of drafts) {
    const text = fs.readFileSync(draft, "utf8");
    const kind = field(text, "kind");
    const slug = field(text, "slug");
    if (!kind || !slug) throw Error(`${draft}: no kind or slug`);
    let replaced = "";
    for (const name of fs.readdirSync(notes)) {
      if (!name.endsWith(".md")) continue;
      const other = fs.readFileSync(path.join(notes, name), "utf8");
      if (field(other, "kind") === kind && field(other, "slug") === slug) {
        fs.rmSync(path.join(notes, name));
        replaced = name;
      }
    }
    fs.writeFileSync(path.join(notes, `${slug}.md`), text);
    console.log(
      `${draft} → ${replaced ? `replaces ${replaced}` : `new ${kind}`}`,
    );
  }

  ok =
    run("node", ["scripts/build-from-vault.mjs"], { DECHIVE_DEV_VAULT: tmp }) &&
    run("npm", ["run", "build"]) &&
    run("npm", ["run", "check"]);
} catch (e) {
  console.error(e.message);
} finally {
  spawnSync("git", ["checkout", "--", ...OUTPUTS], { stdio: "inherit" });
  spawnSync("git", ["clean", "-fq", "--", "public/media"], {
    stdio: "inherit",
  });
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(
  ok
    ? "try-draft: OK — content, build and check passed. Repo restored."
    : "try-draft: FAILED — see above. Repo restored.",
);
process.exit(ok ? 0 : 1);
