import { getAiUpdates } from "@/lib/content/ai-update";
import { getKnowledgePosts } from "@/lib/content/knowledge";
import { legacyGone } from "@/lib/legacy-gone";

// 2026-12-04: 9월 개편 전 옛 사이트는 글을 dechive.dev/<slug>에 두었다.
// 네이버·구글에 아직 그 주소가 남아 있으니, 같은 글이 지금 있으면 새 주소로 영구 이동(308)시킨다.
const SITE_ORIGIN = "https://dechive.dev";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(slug)) {
    if ((await getKnowledgePosts()).some((post) => post.slug === slug))
      return Response.redirect(`${SITE_ORIGIN}/knowledge/${slug}`, 308);
    if ((await getAiUpdates()).some((update) => update.slug === slug))
      return Response.redirect(`${SITE_ORIGIN}/ai-update/${slug}`, 308);
  }
  return legacyGone();
}
