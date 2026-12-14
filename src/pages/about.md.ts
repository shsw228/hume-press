import type { APIRoute } from "astro";
import { aboutDocument } from "@/utils/exportDocuments";
import { markdownResponse } from "@/utils/markdownExport";
import config from "@/config";

export const GET: APIRoute = async ({ site }) =>
  markdownResponse(
    (await aboutDocument(site ?? new URL(config.site.url))).markdown
  );
