<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## AI Update 발행 시간

- 사용자 요청(2026-10-16): 원고를 늦게 전달받아도 AI Update의 표시 시간은 항상 한국시간 낮 12:00입니다.
- 원고의 기록 날짜를 유지하고 Sanity `publishedAt`을 해당 날짜의 `03:00:00.000Z`로 저장하세요. 원고에 날짜가 없으면 한국시간의 오늘 날짜를 사용하세요.
- 공식 발표 일시와 조사 기준은 본문에서 별도로 보존하세요. Knowledge에는 이 규칙을 적용하지 않습니다.
