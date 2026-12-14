import type { ImageMetadata } from "astro";
import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import { getPostUrl } from "./getPostPaths";
import { getSortedPosts } from "./getSortedPosts";
import { absolutizeLinks, frontmatterBlock } from "./markdownExport";

/** A page rendered as standalone markdown for `*.md` twins and `llms-full.txt`. */
export type ExportDocument = {
  title: string;
  description: string;
  url: string;
  mdUrl: string;
  markdown: string;
};

const withFrontmatter = (
  fields: Record<string, string | string[] | undefined>,
  body: string
) => `${frontmatterBlock(fields)}\n\n${body.trim()}\n`;

export function postDocument(
  post: CollectionEntry<"posts">,
  site: URL
): ExportDocument {
  const { title, pubDatetime, modDatetime, tags, description } = post.data;
  const url = new URL(getPostUrl(post.id, post.filePath), site).href;
  const mdUrl = url.replace(/\/$/, ".md");
  // Article images are written as ./images/...; posts/images/ serves them.
  const body = absolutizeLinks(post.body ?? "", new URL("posts/", site));
  return {
    title,
    description,
    url,
    mdUrl,
    markdown: withFrontmatter(
      {
        title,
        pubDatetime: new Date(pubDatetime).toISOString(),
        modDatetime: modDatetime
          ? new Date(modDatetime).toISOString()
          : undefined,
        description,
        tags,
        canonical: url,
      },
      body
    ),
  };
}

export async function postDocuments(site: URL) {
  return getSortedPosts(await getCollection("posts")).map(post =>
    postDocument(post, site)
  );
}

export async function aboutDocument(site: URL): Promise<ExportDocument> {
  const about = await getEntry("pages", "about");
  if (!about) throw new Error("Missing content entry: pages/about");
  const url = new URL("about/", site).href;
  const { title, description = "" } = about.data;
  return {
    title,
    description,
    url,
    mdUrl: new URL("about.md", site).href,
    markdown: withFrontmatter(
      { title, description, canonical: url },
      absolutizeLinks(about.body ?? "", new URL(url))
    ),
  };
}

const workSources = import.meta.glob<string>("/src/pages/works/*.mdx", {
  query: "?raw",
  import: "default",
  eager: true,
});
const workAssets = import.meta.glob<ImageMetadata>("/src/assets/works/*", {
  import: "default",
  eager: true,
});

const attr = (tag: string, name: string) =>
  new RegExp(`${name}=(?:"([^"]*)"|\\{([^}]*)\\})`)
    .exec(tag)
    ?.slice(1)
    .find(Boolean);

/** Turn a Works MDX page into plain markdown: drop imports, replace components with links. */
function workDocument(path: string, source: string, site: URL): ExportDocument {
  const slug = path
    .split("/")
    .pop()!
    .replace(/\.mdx$/, "");
  const [, head = "", rest = source] =
    /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? [];
  const field = (key: string) =>
    new RegExp(`^${key}:\\s*(.*)$`, "m").exec(head)?.[1]?.trim() ?? "";
  const title = field("title");
  const description = field("description");
  const url = new URL(`works/${slug}/`, site).href;

  const images = new Map<string, string>();
  for (const [, name, spec] of rest.matchAll(
    /^import\s+(\w+)\s+from\s+["']@\/assets\/works\/([^"']+)["'];?$/gm
  )) {
    const asset = workAssets[`/src/assets/works/${spec}`];
    if (asset) images.set(name, asset.src);
  }

  const body = rest
    .replace(/^import\s.*$\n?/gm, "")
    .replace(/<Image\b[^>]*\/>/g, tag => {
      const src = images.get(attr(tag, "src") ?? "");
      return src ? `![${attr(tag, "alt") ?? ""}](${src})` : "";
    })
    .replace(/<ModelViewer\b[^>]*\/>/g, tag => {
      const src = attr(tag, "src");
      const label = attr(tag, "ariaLabel") ?? "3D モデル";
      return src
        ? `[${label}（glTF バイナリ / GLB）](${new URL(src, site).href})`
        : "";
    });

  return {
    title,
    description,
    url,
    mdUrl: url.replace(/\/$/, ".md"),
    markdown: withFrontmatter(
      { title, description, canonical: url },
      absolutizeLinks(body, new URL(url))
    ),
  };
}

export function workDocuments(site: URL) {
  return Object.entries(workSources)
    .map(([path, source]) => ({
      slug: path
        .split("/")
        .pop()!
        .replace(/\.mdx$/, ""),
      doc: workDocument(path, source, site),
    }))
    .sort((a, b) => b.slug.localeCompare(a.slug));
}
