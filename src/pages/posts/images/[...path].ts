import type { APIRoute, GetStaticPaths } from "astro";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { BLOG_PATH } from "@/content.config";

// Article images (articles/images/** in hume.com) as-is, so the relative
// ./images/... links in the markdown twins resolve to real files.
const IMAGES_DIR = join(BLOG_PATH, "images");

const TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

export const getStaticPaths = (() => {
  if (!existsSync(IMAGES_DIR)) return [];
  return readdirSync(IMAGES_DIR, { recursive: true, encoding: "utf8" })
    .map(path => path.split("\\").join("/"))
    .filter(path => extname(path).toLowerCase() in TYPES)
    .map(path => ({ params: { path } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const path = String(params.path);
  return new Response(readFileSync(join(IMAGES_DIR, path)), {
    headers: { "Content-Type": TYPES[extname(path).toLowerCase()] },
  });
};
