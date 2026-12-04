import { RefObject, useEffect } from "react";

// Hides <img> elements inside `ref` whose source fails to load. Blog post bodies
// come from Hashnode as an HTML string, so React's onError isn't available — and
// many older posts reference images Hashnode no longer serves (404), which would
// otherwise show as a broken-image icon plus alt text.
export const useHideBrokenImages = (ref: RefObject<HTMLElement | null>, key: unknown) => {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const hide = (img: HTMLImageElement) => {
      img.style.display = "none";
    };

    // `error` doesn't bubble, so listen in the capture phase. Covers lazy images
    // that fail later as the reader scrolls.
    const onError = (e: Event) => {
      if (e.target instanceof HTMLImageElement) hide(e.target);
    };
    root.addEventListener("error", onError, true);

    // Images that failed before this listener existed (during hydration) lost their
    // error event. Re-assigning src makes a broken one fire it again — the same trick
    // next/image uses. Don't hide on `complete && naturalWidth === 0` directly: some
    // browsers report lazy images that haven't started loading that way.
    root.querySelectorAll("img").forEach((img) => {
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) {
        img.src = img.src;
      }
    });

    return () => root.removeEventListener("error", onError, true);
  }, [ref, key]);
};
