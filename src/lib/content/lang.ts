// The site is English; pieces not yet translated are still Korean.
// A piece is Korean while its title has Hangul, so pages can mark it lang="ko".
export function pieceLang(title: string): "ko" | "en" {
  return /[\uac00-\ud7a3]/.test(title) ? "ko" : "en";
}
