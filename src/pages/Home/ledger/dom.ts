export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function q<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}

export const cssVar = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim();

export const esc = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const profile = (name: string) => `https://github.com/${name}`;

// github.com/<name>.png redirects here, but starts refusing when a page asks for a hundred at once.
export const avatar = (name: string, size: number) => `https://avatars.githubusercontent.com/${name}?s=${size}`;

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
export function ago(date: string): string {
  const minutes = (Date.parse(date) - Date.now()) / 60_000;
  if (minutes > -60) return relative.format(Math.round(minutes), "minute");
  if (minutes > -1440) return relative.format(Math.round(minutes / 60), "hour");
  const days = minutes / 1440;
  if (days > -14) return relative.format(Math.round(days), "day");
  if (days > -60) return relative.format(Math.round(days / 7), "week");
  return relative.format(Math.round(days / 30.4), "month");
}

/** Adds listeners and returns one function that removes them all. */
export function listeners() {
  const off: (() => void)[] = [];
  return {
    on<K extends keyof HTMLElementEventMap>(target: EventTarget, type: K | string, fn: (e: never) => void, options?: AddEventListenerOptions) {
      target.addEventListener(type, fn as EventListener, options);
      off.push(() => target.removeEventListener(type, fn as EventListener, options));
    },
    add(fn: () => void) {
      off.push(fn);
    },
    clear() {
      off.splice(0).forEach((fn) => fn());
    },
  };
}
