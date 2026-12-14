import { dirname, relative, resolve, sep } from "node:path";
import sharp from "sharp";

type Node = {
  type: string;
  url?: string;
  children?: Node[];
  data?: { hProperties?: Record<string, unknown> };
};
type File = { path?: string; history?: string[] };

const collectImages = (node: Node, found: Node[] = []): Node[] => {
  if (node.type === "image") found.push(node);
  node.children?.forEach(child => collectImages(child, found));
  return found;
};

/**
 * Point article images (./images/... in hume.com) at the originals served by
 * src/pages/posts/images/ instead of letting Astro re-encode them: they were
 * already converted once on upload, and lossy re-encoding bloats screenshots.
 */
export function remarkArticleImages({
  articlesDir,
  base,
}: {
  articlesDir: string;
  base: string;
}) {
  const imagesDir = resolve(articlesDir, "images");
  const prefix = `${base.replace(/\/?$/, "/")}posts/images/`;

  return async (tree: Node, file: File) => {
    const source = file.path ?? file.history?.[0];
    if (!source) return;

    await Promise.all(
      collectImages(tree).map(async node => {
        if (!node.url || /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(node.url)) return;
        const target = resolve(dirname(source), decodeURI(node.url));
        const rel = relative(imagesDir, target);
        if (rel.startsWith("..") || rel.startsWith(sep)) return;

        node.url = prefix + rel.split(sep).map(encodeURIComponent).join("/");
        const { width, height } = await sharp(target)
          .metadata()
          .catch(() => ({ width: undefined, height: undefined }));
        node.data = {
          ...node.data,
          hProperties: {
            ...node.data?.hProperties,
            ...(width && height && { width, height }),
            loading: "lazy",
            decoding: "async",
          },
        };
      })
    );
  };
}
