import type { LedgerRepo, Person } from "@/types";
import { ago, avatar, esc, listeners, plural, profile, reduced } from "./dom";

const SEATS = 12, COLUMNS = 4, TWIG_SCROLL = 190;
const clamp = (v: number) => Math.min(Math.max(v, 0), 1);

const face = (p: Person) => `<a class="who" ${p.hasProfile ? `href="${profile(p.name)}" target="_blank" rel="noopener"` : 'tabindex="0"'} data-initial="${esc(p.name[0] ?? "?")}" data-tip="${esc(p.name)}, ${plural(p.commits, "commit")}" aria-label="${esc(p.name)}, ${plural(p.commits, "commit")}">${p.hasProfile ? `<img src="${avatar(p.name, 160)}" alt="" loading="lazy">` : ""}</a>`;

function row(r: LedgerRepo) {
  const extra = r.people.length - SEATS, shown = r.people.slice(0, extra > 0 ? SEATS - 1 : SEATS);
  const more = extra > 0 ? `<a class="who rest" href="${r.url}/graphs/contributors" target="_blank" rel="noopener" aria-label="${extra + 1} more contributors">+${extra + 1}</a>` : "";
  const active = r.at ? `, active ${ago(r.at)}` : "";
  return `<li class="repo"><a class="repo-link" href="${r.url}" target="_blank" rel="noopener"><h3>${esc(r.name)}</h3>${r.text ? `<p>${esc(r.text)}</p>` : ""}<small>${plural(r.people.length, "contributor")}${active}</small></a>
    ${r.preview ? `<span class="pv" aria-hidden="true"><img src="${r.preview}" alt="" loading="lazy"></span>` : ""}
    <div class="crew">${shown.map(face).join("")}${more}</div></li>`;
}

interface Line {
  item: HTMLElement;
  path: SVGPathElement;
}
interface Branch extends Line {
  top: number;
  bottom: number;
  length: number;
  head: SVGCircleElement;
  runner: SVGCircleElement;
}
interface Twig extends Line {
  top: number;
  from: number;
  last: number;
  faces: { node: HTMLElement; x: number }[];
}

/** Main grows as you scroll. Each repo branches off and merges back, and its contributors grow out of the other side. */
export function mountTree(panel: HTMLElement, repos: LedgerRepo[], tipHost: HTMLElement) {
  panel.innerHTML = `<ol class="tree"><svg aria-hidden="true"></svg>${repos.map(row).join("")}</ol>`;
  const root = panel.firstElementChild as HTMLElement, svg = root.querySelector("svg") as SVGSVGElement;
  const items = [...root.querySelectorAll<HTMLElement>(".repo")];
  const tip = Object.assign(document.createElement("div"), { className: "hall-tip" });
  tipHost.append(tip);
  const events = listeners();
  let end = 0, trunkX = 0, branches: Branch[] = [], twigs: Twig[] = [], shown: number | null = null, raf = 0;
  let trunk: SVGPathElement | null = null, tipMain: SVGCircleElement | null = null;

  function layout() {
    const narrow = innerWidth <= 960, box = root.getBoundingClientRect();
    end = root.clientHeight;
    trunkX = narrow ? 8 : root.clientWidth / 2;
    const reach = narrow ? 24 : 120;
    const limbs = items.map((item, i) => {
      const side = narrow || i % 2 === 0 ? 1 : -1, lane = trunkX + side * reach;
      const top = item.offsetTop + 20, bottom = item.offsetTop + item.offsetHeight - 20;
      return { item, lane, top, bottom, d: `M${trunkX} ${top} C${trunkX} ${top + 60} ${lane} ${top + 30} ${lane} ${top + 95} V${bottom - 95} C${lane} ${bottom - 30} ${trunkX} ${bottom - 60} ${trunkX} ${bottom}` };
    });
    const sprigs = limbs.flatMap(({ item, lane }) => {
      const spots = [...item.querySelectorAll<HTMLElement>(".who")].map((node) => {
        const b = (node.parentElement as HTMLElement).getBoundingClientRect();
        return { node, x: b.left - box.left + node.offsetLeft + node.offsetWidth / 2, y: b.top - box.top + node.offsetTop + node.offsetHeight / 2 };
      });
      return Array.from({ length: Math.ceil(spots.length / COLUMNS) }, (_, k) => {
        const faces = spots.slice(k * COLUMNS, (k + 1) * COLUMNS), { x, y } = faces[0], last = faces[faces.length - 1].x;
        const from = narrow ? lane : trunkX, bend = from + Math.sign(x - from) * Math.min(Math.abs(x - from), 90), top = y - (narrow ? 20 : 36);
        return { item, top, from, last, faces, d: `M${from} ${top} C${from} ${y} ${from} ${y} ${bend} ${y} H${last}` };
      });
    });
    const pair = (d: string, kind: string) => `<path class="track" d="${d}"/><path class="draw ${kind}" pathLength="1" d="${d}"/>`;
    svg.innerHTML = sprigs.map((t) => pair(t.d, "twig")).join("")
      + limbs.map((b) => pair(b.d, "limb") + `<circle class="head" r="6"/><circle class="runner" r="7" style="offset-path:path('${b.d}')"/>`).join("")
      + pair(`M${trunkX} 0 V${end}`, "trunk") + '<circle class="tip-main" r="10"/>';
    const all = <T extends Element>(name: string) => [...svg.querySelectorAll<T>(name)];
    const [twigPaths, limbPaths, heads, runners] = [all<SVGPathElement>(".twig"), all<SVGPathElement>(".limb"), all<SVGCircleElement>(".head"), all<SVGCircleElement>(".runner")];
    twigs = sprigs.map((t, i) => ({ ...t, path: twigPaths[i] }));
    branches = limbs.map((b, i) => ({ ...b, path: limbPaths[i], head: heads[i], runner: runners[i], length: limbPaths[i].getTotalLength() }));
    trunk = svg.querySelector(".trunk");
    tipMain = svg.querySelector(".tip-main");
    shown = null;
    request();
  }

  function draw(path: SVGPathElement, p: number) {
    path.style.strokeDashoffset = String(1 - p);
    // A finished line drops its dash so rounding cannot leave a gap where it meets the next.
    path.style.strokeDasharray = p === 1 ? "none" : "";
    path.style.visibility = p > 0 ? "" : "hidden";
  }

  function render() {
    raf = 0;
    if (!trunk || !tipMain) return;
    const goal = reduced() ? end : clamp((innerHeight * 0.62 - root.getBoundingClientRect().top) / end) * end;
    shown = shown === null || reduced() ? goal : shown + (goal - shown) * 0.16;
    if (Math.abs(goal - shown) < 0.5) shown = goal;
    draw(trunk, shown / end);
    tipMain.setAttribute("cx", String(trunkX));
    tipMain.setAttribute("cy", String(shown));
    for (const b of branches) {
      const p = clamp((shown - b.top) / (b.bottom - b.top)), at = b.path.getPointAtLength(p * b.length);
      draw(b.path, p);
      b.runner.style.setProperty("--to", `${p * 100}%`);
      b.head.setAttribute("cx", String(at.x));
      b.head.setAttribute("cy", String(at.y));
      b.head.style.opacity = p > 0 && p < 1 ? "1" : "0";
      b.item.style.setProperty("--p", clamp((p - 0.12) / 0.25).toFixed(3));
    }
    for (const t of twigs) {
      const p = clamp((shown - t.top) / Math.min(TWIG_SCROLL, end - t.top));
      draw(t.path, p);
      for (const { node, x } of t.faces) node.classList.toggle("in", p > 0 && p >= Math.abs(x - t.from) / Math.max(Math.abs(t.last - t.from), 1) - 0.12);
    }
    if (shown !== goal) request();
  }
  const request = () => { raf ||= requestAnimationFrame(render); };

  function focus(item: HTMLElement | null) {
    svg.classList.toggle("focus", !!item);
    for (const t of [...branches, ...twigs]) t.path.classList.toggle("hot", t.item === item);
    for (const b of branches) b.runner.classList.toggle("go", b.item === item);
  }
  for (const item of items) {
    events.on(item, "pointerenter", () => focus(item));
    events.on(item, "pointerleave", () => focus(null));
    events.on(item, "pointermove", (e: PointerEvent) => {
      item.style.setProperty("--mx", `${((e.clientX / innerWidth - 0.5) * 28).toFixed(1)}px`);
      item.style.setProperty("--my", `${((e.clientY / innerHeight - 0.5) * 28).toFixed(1)}px`);
    });
  }
  const hide = () => tip.classList.remove("on");
  events.on(root, "pointerover", (e: PointerEvent) => {
    const target = (e.target as Element).closest<HTMLElement>("[data-tip]");
    tip.classList.toggle("on", !!target && e.pointerType === "mouse");
    if (target) tip.textContent = target.dataset.tip ?? "";
  });
  events.on(root, "pointermove", (e: PointerEvent) => {
    tip.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 240)}px, ${Math.min(e.clientY + 18, innerHeight - 50)}px)`;
  });
  events.on(root, "pointerleave", hide);
  events.on(root, "error", (e: Event) => { if (e.target instanceof HTMLImageElement) e.target.remove(); }, { capture: true });
  events.on(window, "scroll", () => { hide(); request(); }, { passive: true });
  const resize = new ResizeObserver(layout);
  resize.observe(root);
  return () => {
    events.clear();
    resize.disconnect();
    cancelAnimationFrame(raf);
    tip.remove();
  };
}
