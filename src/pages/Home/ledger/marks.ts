import { reduced } from "./dom";

// Two loose pen strokes, like a second pass with a marker. viewBox units; each mark stretches to fit its word.
export const PEN_UNDER = ["M3 15 C60 7 140 4 197 9", "M12 20 C80 12 150 11 192 15"];

const MARKS: Record<string, [string, string[]]> = {
  under: ["0 0 200 24", PEN_UNDER],
  swoop: ["0 0 200 24", ["M2 18 C55 7 135 2 197 10 C150 8 80 12 30 21 C52 19 68 16 82 13"]],
  circle: ["0 0 200 80", ["M152 9 C92 1 9 13 7 41 C5 70 118 77 181 63 C207 55 201 21 148 13 C108 7 48 10 18 22", "M170 14 C120 4 30 12 16 38 C8 62 100 72 170 64"]],
};

export function mountMarks(root: HTMLElement) {
  const watch = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("drawn");
      watch.unobserve(target);
    }
  }, { rootMargin: "0px 0px -20% 0px" });
  const svgs: SVGElement[] = [];
  for (const word of root.querySelectorAll<HTMLElement>("[data-mark]")) {
    const [box, strokes] = MARKS[word.dataset.mark ?? "under"];
    word.insertAdjacentHTML("beforeend", `<svg class="mark-${word.dataset.mark === "circle" ? "circle" : "under"}" viewBox="${box}" preserveAspectRatio="none" aria-hidden="true">${strokes.map((d) => `<path d="${d}" pathLength="1"/>`).join("")}</svg>`);
    svgs.push(word.lastElementChild as SVGElement);
    if (reduced()) word.classList.add("drawn");
    else watch.observe(word);
  }
  return () => {
    watch.disconnect();
    svgs.forEach((s) => s.remove());
  };
}
