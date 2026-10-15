// Deliberately whitespace-based. Do not silently discard non-Latin writing.
export function countWords(text: string) {
  return (text.match(/\S+/gu) || []).filter(token => /[\p{L}\p{N}]/u.test(token)).length;
}
