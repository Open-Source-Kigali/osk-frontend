import type { PullRequest } from "@/types";
import { ago, reduced } from "./dom";

const TURN_MS = 6000;

/** The hero subtext: the latest pull requests, one at a time. */
export function mountLive(lede: HTMLElement, pulls: PullRequest[]) {
  if (!pulls.length) return () => {};
  let index = 0;
  function show() {
    const pr = pulls[index];
    const a = Object.assign(document.createElement("a"), { className: "live-status", href: pr.url, target: "_blank", rel: "noopener" });
    const bold = (text: string) => Object.assign(document.createElement("b"), { textContent: text });
    const when = Object.assign(document.createElement("span"), { textContent: pr.merged ? ago(pr.at) : `updated ${ago(pr.at)}` });
    a.append(bold(pr.author), ` ${pr.merged ? "merged" : "opened"} PR #${pr.number} ${pr.merged ? "into" : "in"} `, bold(pr.repo), when);
    lede.replaceChildren(a);
  }
  show();
  const timer = reduced() ? 0 : window.setInterval(() => {
    if (document.hidden || lede.querySelector(":hover, :focus-visible")) return;
    index = (index + 1) % pulls.length;
    show();
  }, TURN_MS);
  return () => clearInterval(timer);
}
