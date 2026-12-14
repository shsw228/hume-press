import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import { getPostSlug } from "@/utils/getPostPaths";
import { postFilter } from "@/utils/postFilter";
import { postDocument } from "@/utils/exportDocuments";
import { markdownResponse } from "@/utils/markdownExport";
import config from "@/config";

// Raw-markdown twin of each article, served at `/posts/{slug}.md`.
export const getStaticPaths = (async () => {
  const posts = await getCollection("posts", postFilter);
  return posts.map(post => ({
    params: { slug: getPostSlug(post.id, post.filePath).replace(/^\//, "") },
    props: post,
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props, site }) =>
  markdownResponse(
    postDocument(
      props as CollectionEntry<"posts">,
      site ?? new URL(config.site.url)
    ).markdown
  );
