import { listeners, reduced } from "./dom";

/** Counts each `[data-n]` up from zero the first time it scrolls into view. */
export function mountCounters(root: HTMLElement) {
  const run = (el: HTMLElement) => {
    const target = Number(el.dataset.n), start = performance.now();
    const step = (t: number) => {
      const p = reduced() ? 1 : Math.min(Math.max((t - start) / 1400, 0), 1);
      el.textContent = Math.round(target * (1 - (1 - p) ** 3)).toLocaleString("en");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    run(e.target as HTMLElement);
    io.unobserve(e.target);
  }));
  root.querySelectorAll("[data-n]").forEach((el) => io.observe(el));
  return () => io.disconnect();
}

export function mountReveal(root: HTMLElement) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  }), { threshold: 0.12 });
  root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/** Words fill in with ink as the paragraph scrolls through the viewport. */
export function mountInk(el: HTMLElement) {
  const spans = [...el.querySelectorAll("span")];
  const events = listeners();
  const update = () => {
    const r = el.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0), 1);
    const lit = reduced() ? spans.length : Math.round(p * spans.length);
    spans.forEach((s, k) => s.classList.toggle("lit", k < lit));
  };
  events.on(window, "scroll", update, { passive: true });
  update();
  return events.clear;
}

/** Turns the page's section lines on around the cursor. */
export function mountSectionLight(root: HTMLElement) {
  const events = listeners();
  events.on(root, "pointermove", (e: PointerEvent) => {
    const sec = (e.target as Element).closest<HTMLElement>(".sec");
    const wrap = sec?.querySelector(".wrap");
    if (!sec || !wrap) return;
    sec.style.setProperty("--mx", `${e.clientX - wrap.getBoundingClientRect().left}px`);
    sec.style.setProperty("--my", `${e.clientY - sec.getBoundingClientRect().top}px`);
  }, { passive: true });
  return events.clear;
}
