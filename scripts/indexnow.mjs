// 2026-12-04 IndexNow: 새로 공개된 dechive.dev 주소를 Bing·Naver 등 IndexNow 참여 검색엔진에 바로 알린다.
// 키 파일은 public/<KEY>.txt 로 사이트에 올라가 있어야 한다. 실패해도 발행은 막지 않는다.
// 사용: node scripts/indexnow.mjs <url> [...]   ·   node scripts/indexnow.mjs --sitemap (사이트맵 전체)
import { fileURLToPath } from "node:url";

export const INDEXNOW_KEY = "b4af85bb8cd9d42f7dae2a55fa9544ae";
const HOST = "dechive.dev";

export async function submitIndexNow(urls) {
  const list = [...new Set(urls)].filter(
    (u) => u.startsWith("https://" + HOST + "/") || u === "https://" + HOST,
  );
  if (!list.length) return { ok: false, status: 0 };
  try {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: "https://" + HOST + "/" + INDEXNOW_KEY + ".txt",
        urlList: list.slice(0, 10000),
      }),
      signal: AbortSignal.timeout(15000),
    });
    return {
      ok: r.status === 200 || r.status === 202,
      status: r.status,
      count: list.length,
    };
  } catch {
    return { ok: false, status: -1 };
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let urls = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  if (process.argv.includes("--sitemap")) {
    const xml = await (
      await fetch("https://" + HOST + "/sitemap.xml", { cache: "no-store" })
    ).text();
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  }
  const res = await submitIndexNow(urls);
  console.log("INDEXNOW", JSON.stringify(res));
  process.exit(res.ok ? 0 : 1);
}
