import type { APIRoute, GetStaticPaths } from "astro";
import { workDocuments } from "@/utils/exportDocuments";
import { markdownResponse } from "@/utils/markdownExport";
import config from "@/config";

// Markdown twin of each Works page; the 3D viewer becomes a link to the GLB.
export const getStaticPaths = (() =>
  workDocuments(new URL(config.site.url)).map(({ slug }) => ({
    params: { slug },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params, site }) => {
  const work = workDocuments(site ?? new URL(config.site.url)).find(
    w => w.slug === params.slug
  );
  return work
    ? markdownResponse(work.doc.markdown)
    : new Response(null, { status: 404 });
};
