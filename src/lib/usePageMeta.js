import { useEffect } from "react";
import { site } from "./site";

/** Sets the browser tab title and meta description for a page. */
export default function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title || `${site.name} | Software, Cloud & IT Services`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description || site.description);
  }, [title, description]);
}
