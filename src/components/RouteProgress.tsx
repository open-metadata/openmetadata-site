import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

// Thin bar at the top of the viewport during client-side navigations. Pages with
// getStaticProps/getServerSideProps wait for their data before switching, and
// without this the old page just sits there looking stuck.
const SHOW_AFTER_MS = 150;

type Phase = "idle" | "loading" | "done";

const RouteProgress = () => {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const showTimer = useRef<ReturnType<typeof setTimeout>>();
  const hideTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const start = (_url: string, { shallow }: { shallow: boolean }) => {
      if (shallow) return;
      clearTimeout(hideTimer.current);
      clearTimeout(showTimer.current);
      showTimer.current = setTimeout(() => setPhase("loading"), SHOW_AFTER_MS);
    };
    // Shallow changes (e.g. the blog search syncing ?q=) never started the bar, so
    // they must not end it either: one can complete while a real navigation is
    // still loading.
    const stop = (_url: string, opts?: { shallow?: boolean }) => {
      if (opts?.shallow) return;
      clearTimeout(showTimer.current);
      // Two stops in a row would otherwise orphan the first timer, which could
      // then hide the bar partway through the next navigation.
      clearTimeout(hideTimer.current);
      setPhase((p) => (p === "loading" ? "done" : "idle"));
      hideTimer.current = setTimeout(() => setPhase("idle"), 300);
    };
    // A navigation superseded by a newer click errors with `cancelled` after the
    // new one has started — keep the bar running for the newer navigation.
    const onError = (err: { cancelled?: boolean }, url: string, opts?: { shallow?: boolean }) => {
      if (!err?.cancelled) stop(url, opts);
    };

    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", stop);
    router.events.on("routeChangeError", onError);
    return () => {
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", stop);
      router.events.off("routeChangeError", onError);
      clearTimeout(showTimer.current);
      clearTimeout(hideTimer.current);
    };
  }, [router]);

  if (phase === "idle") return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      className="fixed top-0 left-0 right-0 h-[3px] z-[2000] pointer-events-none"
    >
      {/* Loading: grows fast, then crawls toward 85% (never "finishes" on its own).
          Done: jumps to full width and fades out. */}
      <div
        className={`h-full bg-[#7147E8] ${
          phase === "done"
            ? "w-full opacity-0 transition-opacity duration-300 ease-out"
            : "w-[85%] animate-route-progress motion-reduce:animate-none"
        }`}
      />
    </div>
  );
};

export default RouteProgress;
