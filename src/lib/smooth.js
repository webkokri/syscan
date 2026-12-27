import Lenis from "lenis";

/** Eases wheel and trackpad scrolling. Left off for visitors who ask for reduced motion. */
const lenis = matchMedia("(prefers-reduced-motion: reduce)").matches || location.pathname.startsWith("/admin")
  ? null
  : new Lenis({ autoRaf: true, lerp: 0.09, anchors: true, allowNestedScroll: true });

/** Scrolls to a position or element, gliding unless `immediate` is set. */
export function scrollToTarget(target, { immediate = false } = {}) {
  if (lenis) {
    lenis.resize(); // the page may have only just changed height
    return lenis.scrollTo(target, { immediate, force: true });
  }
  const behavior = immediate ? "instant" : "auto";
  if (typeof target === "number") window.scrollTo({ top: target, behavior });
  else target.scrollIntoView({ behavior });
}
