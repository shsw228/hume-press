import type { APIRoute } from "astro";
import {
  aboutDocument,
  postDocuments,
  workDocuments,
} from "@/utils/exportDocuments";
import config from "@/config";

// Every post, work and the About page as markdown in one file (llms.txt convention).
export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL(config.site.url);
  const documents = [
    ...(await postDocuments(base)),
    ...workDocuments(base).map(({ doc }) => doc),
    await aboutDocument(base),
  ];

  const body = [
    `# ${config.site.title}`,
    "",
    `> ${config.site.description}`,
    "",
    `Author: ${config.site.author}. Written in Japanese. Index: ${new URL("llms.txt", base).href}`,
    "",
    ...documents.map(doc => doc.markdown),
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
