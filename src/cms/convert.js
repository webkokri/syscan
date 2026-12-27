import { bundledBody, bundledPage } from "./bundled";

const blockTypes = { "x-hero": "Hero", "x-screens": "Screens", "x-impact": "Impact", "x-ticker": "Ticker", "x-homestory": "HomeStory", "x-story": "AppStory" };
let n = 0;
const uid = (type) => `${type}-${Date.now().toString(36)}-${(n++).toString(36)}`;

/** Turns a built-in page into editor blocks: one per section, in the same order. */
export function toBlocks(path) {
  const page = bundledPage(path);
  if (!page) return { root: { props: { title: "", desc: "" } }, content: [] };
  return {
    root: { props: { title: page.title ?? "", desc: page.desc ?? "" } },
    content: bundledBody(path).filter((node) => typeof node !== "string").map((node) => {
      const type = blockTypes[node.t] ?? "Section";
      return { type, props: { id: uid(type), ...(type === "Section" ? { node } : {}) } };
    }),
  };
}
