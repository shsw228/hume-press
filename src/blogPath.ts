// 記事原稿は外部リポジトリ (shsw228/hume.com) を兄弟ディレクトリとして参照する。
// CI でも兄弟関係を保つようにチェックアウトしている。ARTICLES_DIR で上書き可能。
export const BLOG_PATH = process.env.ARTICLES_DIR ?? "../hume.com/articles";
