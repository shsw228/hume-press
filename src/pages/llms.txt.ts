import type { APIRoute } from "astro";
import {
  aboutDocument,
  postDocuments,
  workDocuments,
  type ExportDocument,
} from "@/utils/exportDocuments";
import config from "@/config";

// llms.txt — a plain-text site map for LLMs/agents (https://llmstxt.org).
// Links point at the raw `.md` twins so agents get clean source, not HTML.
const entry = ({ title, mdUrl, description }: ExportDocument) =>
  `- [${title}](${mdUrl})${description ? `: ${description}` : ""}`;

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL(config.site.url);
  const about = await aboutDocument(base);

  const lines = [
    `# ${config.site.title}`,
    "",
    `> ${config.site.description}`,
    "",
    `Author: ${config.site.author}. Written in Japanese. Every page listed here is also available as HTML at the same URL without the \`.md\` suffix.`,
    "",
    `Full text of all posts and works in one file: ${new URL("llms-full.txt", base).href}`,
    "",
    "## Posts",
    "",
    ...(await postDocuments(base)).map(entry),
    "",
    "## Works",
    "",
    ...workDocuments(base).map(({ doc }) => entry(doc)),
    "",
    "## Optional",
    "",
    entry(about),
    `- [RSS](${new URL("rss.xml", base).href})`,
    `- [Tags](${new URL("tags/", base).href})`,
    `- [Archives](${new URL("archives/", base).href})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
