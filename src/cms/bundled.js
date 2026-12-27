import pages from "../content/pages.json";

/** Sections that are added in code and are not part of pages.json: where they go on each page. */
const stories = { "/": [2, "x-homestory"], "/services/web-and-mobile-apps": [3, "x-story"] };

export const bundledPaths = Object.keys(pages);
export const bundledPage = (path) => pages[path];

export function bundledBody(path) {
  const [at, t] = stories[path] ?? [];
  return t ? pages[path].body.toSpliced(at, 0, { t }) : pages[path].body;
}
