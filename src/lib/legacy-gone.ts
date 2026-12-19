// 2026-12-04: 개편 전 옛 사이트에만 있던 글(/archive, /deep-dive, /logs, /en/...)은 지금 없다.
// 410(삭제됨)으로 답해 검색엔진이 404보다 빨리 정리하게 하고, 사람에게는 갈 곳을 알려 준다.
export function legacyGone(): Response {
  return new Response(
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page removed | DECHIVE</title></head><body style="font-family:sans-serif;margin:0;min-height:100vh;display:flex;flex-direction:column;line-height:1.7"><main style="flex:1 0 auto;padding:48px"><h1>This page was removed</h1><p>It belonged to an earlier version of DECHIVE and is no longer published.</p><p><a href="/ai-update">AI Updates</a> · <a href="/knowledge">Knowledge</a> · <a href="/">DECHIVE home</a></p></main><footer style="padding:20px 48px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280">© Dechive AI Center · Business Registration No. 170-09-03667 · <a href="/privacy" style="color:inherit">Privacy Policy</a></footer></body></html>',
    {
      status: 410,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    },
  );
}
