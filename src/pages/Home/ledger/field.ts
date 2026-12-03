import type { CommitDay } from "@/types";
import { cssVar, listeners, reduced } from "./dom";

const SIZE = 13, GAP = 5, RADIUS = 210, ROUND = 4, STEP = SIZE + GAP;
const fmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });

interface Cell extends CommitDay {
  x: number;
  y: number;
  calm: number;
}

/** The hero background: one square per day of commits, lit only around the cursor. */
export function mountField(host: HTMLElement, history: CommitDay[], tipHost: HTMLElement) {
  const canvas = host.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx || !history.length) return () => {};
  const tip = Object.assign(document.createElement("div"), { className: "tip" });
  tipHost.append(tip);
  const events = listeners();
  let cells: Cell[] = [], cols = 0, mouse = { x: -999, y: -999 }, glow = { x: -999, y: -999 };
  let hovered: Cell | null = null, raf = 0, driftRaf = 0, idle = true, visible = true, lastFrame = 0;

  // The grid is the page background, so it goes quiet behind the headline, the nav and the stats.
  function calmAt(x: number, y: number) {
    const w = host.clientWidth, h = host.clientHeight, foot = host.querySelector<HTMLElement>(".stats")?.offsetHeight ?? 110;
    const ramp = (v: number, from: number, to: number) => Math.min(Math.max((v - from) / (to - from), 0), 1);
    const centre = ramp(Math.hypot((x - w / 2) / Math.max(w * 0.34, 330), (y - h * 0.46) / (h * 0.36)), 0.62, 1.15);
    return Math.min(centre, 0.3 + 0.7 * ramp(y, 50, 90), ramp(h - y, foot + 10, foot + 80));
  }

  function layout() {
    const w = host.clientWidth, h = host.clientHeight, dpr = devicePixelRatio || 1;
    canvas!.width = w * dpr;
    canvas!.height = h * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / STEP);
    const total = cols * Math.ceil(h / STEP), length = history.length;
    // History is shorter than the screen, so it wraps; the last cell is always the latest day.
    cells = Array.from({ length: total }, (_, k) => {
      const x = (k % cols) * STEP, y = Math.floor(k / cols) * STEP;
      return { x, y, calm: calmAt(x, y), ...history[(((length - total + k) % length) + length) % length] };
    });
    if (reduced() && glow.x < -500) glow = { x: w * 0.84, y: h * 0.4 };
    draw();
  }

  function draw() {
    const greens = [0, 1, 2, 3, 4].map((n) => cssVar(host, `--g${n}`)), beam = cssVar(host, "--beam");
    ctx!.clearRect(0, 0, host.clientWidth, host.clientHeight);
    for (const c of cells) {
      const light = Math.max(0, 1 - Math.hypot(c.x + SIZE / 2 - glow.x, c.y + SIZE / 2 - glow.y) / RADIUS) ** 1.1;
      if (light === 0) continue;
      ctx!.globalAlpha = c === hovered ? 1 : Math.min(light * 1.6, 1) * c.calm;
      ctx!.fillStyle = greens[c.level];
      ctx!.beginPath();
      ctx!.roundRect(c.x, c.y, SIZE, SIZE, ROUND);
      ctx!.fill();
      ctx!.globalAlpha = light * c.calm * (0.2 + 0.2 * c.level);
      ctx!.fillStyle = beam;
      ctx!.fill();
      if (c === hovered) {
        ctx!.globalAlpha = 1;
        ctx!.strokeStyle = cssVar(host, "--ink");
        ctx!.lineWidth = 1.5;
        ctx!.stroke();
      }
    }
    ctx!.globalAlpha = 1;
  }

  function drift(time: number) {
    if (!idle || !visible || reduced()) return;
    driftRaf = requestAnimationFrame(drift);
    if (time - lastFrame < 32) return;
    lastFrame = time;
    const w = host.clientWidth, h = host.clientHeight;
    const target = { x: w * (0.5 + 0.42 * Math.cos(time / 5200)), y: h * (0.45 + 0.3 * Math.sin(time / 3400)) };
    const ease = glow.x < -500 ? 1 : 0.06;
    glow = { x: glow.x + (target.x - glow.x) * ease, y: glow.y + (target.y - glow.y) * ease };
    draw();
  }
  const startDrift = () => {
    cancelAnimationFrame(driftRaf);
    driftRaf = requestAnimationFrame(drift);
  };

  function tick() {
    glow.x += (mouse.x - glow.x) * 0.18;
    glow.y += (mouse.y - glow.y) * 0.18;
    draw();
    raf = Math.abs(mouse.x - glow.x) + Math.abs(mouse.y - glow.y) > 0.5 ? requestAnimationFrame(tick) : 0;
  }

  events.on(host, "pointermove", (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    idle = false;
    if (glow.x < -500 || reduced()) glow = { ...mouse };
    const c = cells[Math.floor(mouse.y / STEP) * cols + Math.floor(mouse.x / STEP)];
    const overUi = (e.target as Element).closest("a, button, [data-no-tip]");
    hovered = !overUi && c && mouse.x - c.x <= SIZE && mouse.y - c.y <= SIZE ? c : null;
    if (hovered) {
      tip.textContent = `${hovered.n} commit${hovered.n === 1 ? "" : "s"} · ${fmt.format(hovered.date)}`;
      tip.style.left = `${r.left + hovered.x + SIZE / 2}px`;
      tip.style.top = `${r.top + hovered.y}px`;
    }
    tip.classList.toggle("on", !!hovered);
    if (!raf) raf = requestAnimationFrame(tick);
  });
  events.on(host, "pointerleave", () => {
    hovered = null;
    tip.classList.remove("on");
    cancelAnimationFrame(raf);
    raf = 0;
    idle = true;
    draw();
    startDrift();
  });
  events.on(document, "themechange", draw);
  const resize = new ResizeObserver(layout);
  resize.observe(host);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) startDrift();
  });
  watch.observe(host);

  return () => {
    events.clear();
    resize.disconnect();
    watch.disconnect();
    cancelAnimationFrame(raf);
    cancelAnimationFrame(driftRaf);
    tip.remove();
  };
}

export function historyFrom(dates: string[]): CommitDay[] {
  if (!dates.length) return [];
  const byDay = new Map<string, number>();
  for (const d of dates) byDay.set(d.slice(0, 10), (byDay.get(d.slice(0, 10)) ?? 0) + 1);
  const first = Date.parse([...byDay.keys()].sort()[0]), DAY = 864e5;
  return Array.from({ length: Math.floor((Date.now() - first) / DAY) + 1 }, (_, i) => {
    const date = new Date(first + i * DAY), n = byDay.get(date.toISOString().slice(0, 10)) ?? 0;
    const level = n === 0 ? 0 : n < 3 ? 1 : n < 7 ? 2 : n < 15 ? 3 : 4;
    return { n, date, level };
  });
}
