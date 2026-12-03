import { useEffect, useState } from "react";
import { LEDGER_NAV } from "@/constants/ledger";
import JoinMenu from "./JoinMenu";
import { PEN_UNDER } from "../ledger/marks";

const Pen = () => (
  <svg className="nav-pen" viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true">
    {PEN_UNDER.map((d) => <path key={d} d={d} pathLength={1} />)}
  </svg>
);

const Heart = () => (
  <svg className="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z" /></svg>
);

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

const BrandMark = () => (
  <img className="brand-mark" src="/OSK-Favicon-logo.svg" alt="" aria-hidden="true" />
);

export { BrandMark };

export default function LedgerHeader({ theme, onToggleTheme }: Props) {
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menu]);
  useEffect(() => {
    const update = () => setSolid(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`top${solid || menu ? " solid" : ""}`}>
      <div className="wrap g12">
        <a href="/" className="cell brand"><BrandMark />Open Source Kigali</a>
        <nav className="cell menu" aria-label="Sections">
          {LEDGER_NAV.map((l) => <a key={l.href} href={l.href}>{l.label}<Pen /></a>)}
          <a className="donate-link" href="/donate"><Heart />Donate<Pen /></a>
        </nav>
        <div className="cell theme">
          <button onClick={onToggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
            <span className="mono">theme</span>
          </button>
          <button className="burger" aria-expanded={menu} aria-controls="sheet" aria-label={menu ? "Close sections" : "Open sections"} onClick={() => setMenu(!menu)}>
            <span aria-hidden="true" />
          </button>
        </div>
        <JoinMenu />
      </div>
      {menu && (
        <nav className="sheet" id="sheet" aria-label="Sections">
          {LEDGER_NAV.map((l) => <a key={l.href} href={l.href} onClick={() => setMenu(false)}>{l.label}</a>)}
          <a className="donate-link" href="/donate"><Heart />Donate</a>
        </nav>
      )}
    </header>
  );
}
