import { useEffect, useRef } from "react";
import type { Commit } from "@/types";
import { GOOD_FIRST_ISSUES, LEDGER_COMMUNITY_LINKS, LEDGER_NAV, LEDGER_PARTNER_LINKS } from "@/constants/ledger";
import { mountFooter } from "../ledger/footer";

interface Props {
  commits: Commit[];
  urlOf: (c: Commit) => string;
}

export default function LedgerFooter({ commits, urlOf }: Props) {
  const footer = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = footer.current?.closest<HTMLElement>(".ledger");
    if (!footer.current || !root) return;
    return mountFooter(footer.current, commits, urlOf, root);
  }, [commits, urlOf]);
  const touch = typeof matchMedia !== "undefined" && !matchMedia("(hover: hover)").matches;

  return (
    <footer className="moss" id="community" ref={footer}>
      <video src="/ledger/pasture.mp4" poster="/ledger/pasture.jpg" muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
      <div className="wrap g12 foot-top">
        <div className="foot-lead">
          <p>Built in the open, by the people behind <span className="mark" data-mark="under">every pixel</span> below.</p>
          <a className="btn solid" href={GOOD_FIRST_ISSUES} target="_blank" rel="noopener">Find a good first issue <span aria-hidden="true">↗</span></a>
        </div>
        <nav className="foot-col" aria-label="Site"><h3>Site</h3>{LEDGER_NAV.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>
        <nav className="foot-col" aria-label="Community"><h3>Community</h3>{LEDGER_COMMUNITY_LINKS.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}</nav>
        <nav className="foot-col" aria-label="Partners"><h3>Partners</h3>{LEDGER_PARTNER_LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>
      </div>
      <div className="wrap foot-osk"><div><canvas role="img" aria-label="OSK, drawn with one pixel for each recent commit" /></div></div>
      <div className="wrap foot-end">
        <span className="foot-note">{commits.length ? `${commits.length.toLocaleString("en")} recent commits. ${touch ? "Tap" : "Hover"} a pixel to see whose it is.` : ""}</span>
        <span className="credit" aria-label="Designed by Increment Studio, by Mukunzi"><i aria-hidden="true" /><span>Increment Studio<small>by Mukunzi</small></span></span>
      </div>
    </footer>
  );
}
