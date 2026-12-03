import { useCallback, useEffect, useRef, useState } from "react";
import type { Commit } from "@/types";
import SEO from "@/components/SEO";
import { PAGE_SEO } from "@/config/seo";
import { useLedger } from "@/hooks/useLedger";
import { FALLBACK_VOICES } from "@/constants/ledger";
import { mountCounters, mountReveal, mountSectionLight } from "./ledger/effects";
import { mountMarks } from "./ledger/marks";
import LedgerHeader from "./sections/LedgerHeader";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Repos from "./sections/Repos";
import Join from "./sections/Join";
import Calendar from "./sections/Calendar";
import Photos from "./sections/Photos";
import Voices from "./sections/Voices";
import Wall from "./sections/Wall";
import Faq from "./sections/Faq";
import Upstream from "./sections/Upstream";
import LedgerFooter from "./sections/LedgerFooter";
import "./ledger.css";

type Theme = "light" | "dark";
const THEME_KEY = "osk-theme";

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Storage blocked: fall back to the system setting.
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const HomePage = () => {
  const root = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const state = useLedger();
  const data = state.status === "ready" ? state.data : null;
  const urlOf = useCallback((c: Commit) => data?.repos.find((r) => r.id === c.repo)?.url.concat(`/commit/${c.sha}`) ?? "#", [data]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    const apply = () => {
      setTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch { /* Storage blocked: the choice lasts this visit. */ }
    };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply);
    else apply();
  };
  useEffect(() => { document.dispatchEvent(new Event("themechange")); }, [theme]);

  useEffect(() => {
    if (!root.current) return;
    const off = [mountMarks(root.current), mountReveal(root.current), mountSectionLight(root.current)];
    return () => off.forEach((fn) => fn());
  }, []);
  useEffect(() => (root.current && data ? mountCounters(root.current) : undefined), [data]);

  return (
    <div className="ledger" data-theme={theme} ref={root}>
      <SEO {...PAGE_SEO.home} />
      <LedgerHeader theme={theme} onToggleTheme={toggleTheme} />
      <Hero data={data} />
      <About />
      <Repos repos={data?.repos ?? null} />
      <Join issues={data?.issues ?? []} />
      <Calendar />
      <Photos />
      <Voices voices={data?.voices ?? FALLBACK_VOICES} />
      <Wall commits={data?.commits ?? []} />
      <Upstream />
      <Faq />
      <LedgerFooter commits={data?.commits ?? []} urlOf={urlOf} />
    </div>
  );
};

export default HomePage;
