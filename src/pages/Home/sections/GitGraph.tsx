import { useEffect, useRef } from "react";

// A feature branch leaves main at step 1, picks up a commit at step 2 and merges back at step 3.
export default function GitGraph() {
  const svg = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void el.classList.add("in");
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      el.classList.add("in");
      io.disconnect();
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="git-graph" ref={svg} aria-hidden="true">
      <svg viewBox="0 0 300 40" preserveAspectRatio="none">
        <path className="main" d="M0 30 H300" pathLength={1} />
        <path className="branch" d="M8 30 C30 30 30 10 55 10 H245 C270 10 270 30 292 30" pathLength={1} />
      </svg>
      <i className="c1" /><i className="c2" /><i className="c3" />
    </div>
  );
}
