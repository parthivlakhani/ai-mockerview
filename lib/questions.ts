const CODE_FENCE = /```(?:json)?/gi;
const LIST_PREFIX = /^\s*(?:[-*\u2022]|\d+[.)])\s*/;
const SURROUNDING_QUOTES = /^["'`]|["'`],?$/g;

/**
 * Turn whatever the model returned into a plain list of questions.
 * The prompt asks for a JSON array, but models routinely wrap it in a code
 * fence, add a sentence before it, or return a bulleted list instead. Any of
 * those used to throw inside JSON.parse and take the whole request down with a
 * 500, so parse defensively and fall back to reading the text line by line.
 */
export function extractQuestions(text: string): string[] {
  if (typeof text !== "string") return [];

  const cleaned = text.replace(CODE_FENCE, "").trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");

  if (start !== -1 && end > start) {
    try {
      const parsed: unknown = JSON.parse(cleaned.slice(start, end + 1));
      if (Array.isArray(parsed)) {
        // A valid array is authoritative, even an empty one.
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean);
      }
    } catch {
      // Fall through to the line-based fallback below.
    }
  }

  return cleaned
    .split("\n")
    .map((line) => line.replace(LIST_PREFIX, "").replace(SURROUNDING_QUOTES, "").trim())
    .filter((line) => line.length > 0 && line !== "[" && line !== "]");
}
