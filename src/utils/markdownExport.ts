/**
 * Helpers for the raw-markdown exports (`*.md`, `llms-full.txt`).
 * Those files are read out of context, so every link in them must be absolute.
 */

const ABSOLUTE = /^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i;
const INLINE_LINK = /(!?\[[^\]]*\]\()(<[^>]+>|[^)\s]+)/g;
const REFERENCE_DEF = /^(\s{0,3}\[[^\]]+\]:\s*)(<[^>]+>|\S+)/;
const FENCE = /^\s*(```|~~~)/;

const resolve = (target: string, base: URL) => {
  const bare = target.replace(/^<|>$/g, "");
  if (ABSOLUTE.test(bare)) return target;
  try {
    return new URL(bare, base).href;
  } catch {
    return target;
  }
};

/** Resolve relative link and image targets against `base`, leaving code blocks alone. */
export function absolutizeLinks(markdown: string, base: URL): string {
  let fenced = false;
  return markdown
    .split("\n")
    .map(line => {
      if (FENCE.test(line)) {
        fenced = !fenced;
        return line;
      }
      if (fenced) return line;
      return line
        .replace(
          REFERENCE_DEF,
          (_, head, target) => head + resolve(target, base)
        )
        .replace(
          INLINE_LINK,
          (_, head, target) => head + resolve(target, base)
        );
    })
    .join("\n");
}

/** Build a YAML-ish frontmatter block from plain values (strings are JSON-quoted). */
export function frontmatterBlock(
  fields: Record<string, string | string[] | undefined>
): string {
  const lines = Object.entries(fields).flatMap(([key, value]) => {
    if (value === undefined || value === "") return [];
    if (Array.isArray(value)) return [`${key}: [${value.join(", ")}]`];
    return [
      `${key}: ${/^[\w:/.+-]+$/.test(value) ? value : JSON.stringify(value)}`,
    ];
  });
  return ["---", ...lines, "---"].join("\n");
}

export const markdownResponse = (body: string) =>
  new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
