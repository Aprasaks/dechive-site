/** "Dec 22, 2026", in Korean time. */
export function formatPublishedDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

/** English is counted in words; Korean, if there is ever any, in characters. */
export function readingTime(text: string) {
  const characters = text.replace(/\s/g, "").length;
  const hangul = text.match(/[\uac00-\ud7a3]/g)?.length ?? 0;
  const minutes =
    hangul > characters * 0.3
      ? characters / 500
      : text.trim().split(/\s+/).length / 220;

  return Math.max(1, Math.ceil(minutes));
}

export function splitKnowledgeTitle(title: string) {
  const separator = " — ";
  const separatorIndex = title.indexOf(separator);

  if (separatorIndex === -1) {
    return { headline: title, subheading: null };
  }

  return {
    headline: title.slice(0, separatorIndex),
    subheading: title.slice(separatorIndex + separator.length),
  };
}

const QUESTION =
  /^(?:(?:what|why|who|when|which|where)(?! to\b)|how (?:do|does|is|are|can|much|many)|is|are|do|does|can|should)\b/i;

/** Short title for large headings and cards: the part before " — ". */
export function displayHeadline(title: string) {
  const { headline, subheading } = splitKnowledgeTitle(title);

  return subheading && QUESTION.test(headline) && !headline.endsWith("?")
    ? `${headline}?`
    : headline;
}
