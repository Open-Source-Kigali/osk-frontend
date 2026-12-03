import { useEffect, useState } from "react";
import { LEDGER_NAV } from "@/constants/ledger";

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

const BrandMark = () => (
  <span className="brand-mark" aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
  </span>
);

export { BrandMark };

export default function LedgerHeader({ theme, onToggleTheme }: Props) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const update = () => setSolid(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`top${solid ? " solid" : ""}`}>
      <div className="wrap g12">
        <a href="#" className="cell brand"><BrandMark />Open Source Kigali</a>
        <nav className="cell menu" aria-label="Sections">
          {LEDGER_NAV.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        <div className="cell theme">
          <button onClick={onToggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
            <span className="mono">theme</span>
          </button>
        </div>
        <a href="#join" className="cell join"><b>Join<i className="long"> the community</i></b> <span aria-hidden="true">&rarr;</span></a>
      </div>
    </header>
  );
}
