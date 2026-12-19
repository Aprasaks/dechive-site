<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Content lives in Obsidian, not here

This repo holds code only. Every piece (Knowledge and AI Updates) is a markdown
note in the Obsidian vault folder `플랫폼/dechive.dev` (iCloud:
`~/Library/Mobile Documents/iCloud~md~obsidian/Documents/플랫폼/dechive.dev`).
Read these before touching content:

- `README.md` — what the site is, note properties, body syntax, publish flow.
- `분류 지도.md` — the fixed Knowledge category map, allowed tags and boundary
  rules. Every Knowledge piece names one category and at most three of its tags.
- `글쓰기 규칙.md` — how to write a new English piece: titles that get
  clicked, bodies AI answers can cite, accuracy, images, property templates.
- `번역 규칙.md` — how old Korean pieces are translated to English.
- `검색 노출.md` — SEO/AEO/GEO state and what has been done on the site.

Publish flow: draft in `초안/<slug>.md` → `npm run try-draft -- <draft>`
(runs content, build and check on a copy of the vault, then restores the repo)
→ note approved by the owner → `글/<slug>.md` → `npm run content` (writes
`src/content/*.json` and `public/media/`) → check locally → commit and push
(Vercel deploys main) → `node scripts/indexnow.mjs <new urls>`. `npm run content` refuses unknown categories or tags
and media names without `-<width>x<height>`; fix the note, never the check.
Do not add drafts, research or raw data to this repo.

## AI Update publish time

- Owner's rule (2026-10-16): an AI Update always shows 12:00 KST, even if the
  manuscript arrives late.
- Keep the manuscript's date and set the note's `published` to that date at
  `03:00:00.000Z`. If the manuscript has no date, use today's date in KST.
- Keep the official announcement time and research cut-off in the body. This
  rule does not apply to Knowledge.
