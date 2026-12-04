import { defineQuery } from "next-sanity";

import { client } from "@/sanity/lib/client";

// 2026-12-04: 9월 개편 전 옛 사이트는 글을 dechive.dev/<slug>에 두었다.
// 네이버·구글에 아직 그 주소가 남아 있으니, 같은 글이 지금 있으면 새 주소로 영구 이동(308)시킨다.
const legacyQuery = defineQuery(`{
  "knowledge": defined(*[_type == "knowledge" && status == "published" && humanVerified == true && slug.current == $slug][0]._id),
  "aiUpdate": defined(*[_type == "aiUpdate" && status == "published" && slug.current == $slug][0]._id)
}`);

const SITE_ORIGIN = "https://dechive.dev";

export const revalidate = 3600;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(slug)) {
    const found = await client.fetch<{ knowledge: boolean; aiUpdate: boolean }>(
      legacyQuery,
      { slug },
      { perspective: "published", useCdn: true, next: { revalidate } },
    );
    if (found.knowledge)
      return Response.redirect(`${SITE_ORIGIN}/knowledge/${slug}`, 308);
    if (found.aiUpdate)
      return Response.redirect(`${SITE_ORIGIN}/ai-update/${slug}`, 308);
  }
  return new Response(
    '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>페이지를 찾을 수 없어요 | DECHIVE</title></head><body style="font-family:sans-serif;padding:48px"><h1>이 주소는 사이트 개편으로 바뀌었어요</h1><p><a href="/knowledge">Knowledge 전체 글 보기</a> · <a href="/">DECHIVE 홈</a></p></body></html>',
    { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
