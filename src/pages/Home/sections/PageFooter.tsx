import { LEDGER_COMMUNITY_LINKS, LEDGER_NAV, LEDGER_PARTNER_LINKS } from "@/constants/ledger";

export default function PageFooter() {
  return (
    <footer className="moss page-foot">
      <div className="wrap g12 foot-top">
        <div className="foot-lead"><p>Built in the open, in Kigali.</p></div>
        <nav className="foot-col" aria-label="Site"><h3>Site</h3>{LEDGER_NAV.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>
        <nav className="foot-col" aria-label="Community"><h3>Community</h3>{LEDGER_COMMUNITY_LINKS.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}</nav>
        <nav className="foot-col" aria-label="Partners"><h3>Partners</h3>{LEDGER_PARTNER_LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>
      </div>
      <div className="wrap foot-end">
        <span className="credit" aria-label="Designed by Increment Studio, by Mukunzi"><i aria-hidden="true" /><span>Increment Studio<small>by Mukunzi</small></span></span>
      </div>
    </footer>
  );
}
