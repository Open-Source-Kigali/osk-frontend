import type { Commit } from "@/types";
import { listeners, reduced } from "./dom";
import { osk } from "./glyphs";

const fmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });

interface Pixel {
  left: number;
  top: number;
  commit: Commit | null;
  rest: number;
  alpha: number;
  scale: number;
}

/** OSK drawn with one pixel per recent commit. Empty pixels wait for the next contributor. */
export function mountFooter(footer: HTMLElement, commits: Commit[], urlOf: (c: Commit) => string, tipHost: HTMLElement) {
  const canvas = footer.querySelector("canvas"), ctx = canvas?.getContext("2d"), video = footer.querySelector("video");
  if (!canvas || !ctx) return () => {};
  const tip = Object.assign(document.createElement("div"), { className: "tip commit-tip" });
  const title = document.createElement("b"), detail = document.createElement("span");
  tip.append(title, detail);
  tipHost.append(tip);
  const events = listeners();
  let pixels: Pixel[] = [], cell = 0, hovered: Pixel | null = null, raf = 0;

  function layout() {
    const box = canvas!.parentElement as HTMLElement, width = box.clientWidth, height = box.clientHeight, dpr = devicePixelRatio || 1;
    const { w, h, pixels: slots } = osk(width < 700 ? "narrow" : "wide");
    // The letters take the height that is left, then spread apart to reach both edges.
    cell = Math.min(height / h, width / (w * 3.2));
    const stride = (width - w * cell) / 2, top = height - h * cell;
    canvas!.width = width * dpr;
    canvas!.height = height * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const recent = commits.slice(0, slots.length).reverse();
    pixels = slots.map((p, i) => {
      const commit = recent[i] ?? null, rest = commit ? 1 : 0.22;
      return { left: p.letter * stride + p.x * cell, top: top + p.y * cell, commit, rest, alpha: rest, scale: 0.86 };
    });
    hovered = null;
    request();
  }

  function render() {
    raf = 0;
    let moving = false;
    ctx!.clearRect(0, 0, canvas!.clientWidth, canvas!.clientHeight);
    ctx!.fillStyle = "#fff";
    for (const p of pixels) {
      const sameAuthor = hovered?.commit && p.commit?.author === hovered.commit.author;
      const alpha = p === hovered ? 1 : !hovered?.commit || sameAuthor ? p.rest : p.rest * 0.4;
      const scale = p === hovered ? 1.5 : 0.86;
      p.alpha += (alpha - p.alpha) * (reduced() ? 1 : 0.2);
      p.scale += (scale - p.scale) * (reduced() ? 1 : 0.25);
      moving ||= Math.abs(alpha - p.alpha) > 0.01 || Math.abs(scale - p.scale) > 0.01;
      const size = cell * p.scale;
      ctx!.globalAlpha = p.alpha;
      ctx!.beginPath();
      ctx!.roundRect(p.left + (cell - size) / 2, p.top + (cell - size) / 2, size, size, size * 0.16);
      ctx!.fill();
    }
    if (moving) request();
  }
  const request = () => { raf ||= requestAnimationFrame(render); };

  function point(e: PointerEvent) {
    const box = canvas!.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    const next = pixels.find((p) => x >= p.left && x < p.left + cell && y >= p.top && y < p.top + cell) ?? null;
    if (next === hovered) return;
    hovered = next;
    canvas!.style.cursor = hovered ? "pointer" : "";
    tip.classList.toggle("on", !!hovered);
    if (hovered) {
      const c = hovered.commit;
      title.textContent = c ? c.title : "This pixel is waiting for your commit";
      detail.textContent = c ? `${c.author} · ${c.repo} · ${fmt.format(new Date(c.date))}` : "Pick a first issue";
      const half = tip.offsetWidth / 2 + 8;
      tip.style.left = `${Math.min(Math.max(box.left + hovered.left + cell / 2, half), innerWidth - half)}px`;
      tip.style.top = `${box.top + hovered.top}px`;
    }
    request();
  }
  const clear = () => {
    hovered = null;
    tip.classList.remove("on");
    request();
  };
  events.on(canvas, "pointermove", point);
  events.on(canvas, "pointerdown", point);
  events.on(canvas, "pointerleave", clear);
  events.on(window, "scroll", () => { if (hovered) clear(); }, { passive: true });
  events.on(canvas, "click", (e: PointerEvent) => {
    if (!hovered || e.pointerType === "touch") return;
    if (hovered.commit) window.open(urlOf(hovered.commit), "_blank", "noopener");
    else location.hash = "join";
  });
  const resize = new ResizeObserver(layout);
  resize.observe(canvas.parentElement as HTMLElement);
  const watch = new IntersectionObserver(([entry]) => {
    if (!video) return;
    if (entry.isIntersecting && !reduced()) video.play().catch(() => {}); // Autoplay may be blocked; the poster frame is enough.
    else video.pause();
  });
  watch.observe(footer);
  return () => {
    events.clear();
    resize.disconnect();
    watch.disconnect();
    cancelAnimationFrame(raf);
    tip.remove();
  };
}
