import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Ties a timeline to the scroll through `root`, one time unit per caption, and swaps the captions as it goes.
 * `build` adds the artwork. With reduced motion nothing runs and the CSS shows the finished state.
 */
export default function useStory(root, build) {
  useLayoutEffect(() => {
    // The editor shows stories fully built and still.
    if (root.current.classList.contains("as-static")) return;
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      const captions = q(".as-step");
      const marks = q(".as-progress i");
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.9 },
      });
      gsap.set(captions.slice(1), { autoAlpha: 0, y: 30 });
      captions.forEach((caption, i) => {
        if (i) tl.to(captions[i - 1], { autoAlpha: 0, y: -30, duration: 0.2 }, i - 0.1).to(caption, { autoAlpha: 1, y: 0, duration: 0.25 }, i + 0.1);
        tl.fromTo(marks[i], { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none" }, i);
      });
      build(tl, q);
    });
    return () => media.revert();
  }, []);
}
