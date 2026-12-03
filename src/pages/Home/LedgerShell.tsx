import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { mountReveal } from "./ledger/effects";
import { mountMarks } from "./ledger/marks";
import LedgerHeader from "./sections/LedgerHeader";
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

interface Props {
  children: ReactNode;
  footer: ReactNode;
  onMount?: (root: HTMLDivElement) => () => void;
}

export default function LedgerShell({ children, footer, onMount }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<Theme>(initialTheme);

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
    const off = [mountMarks(root.current), mountReveal(root.current), onMount?.(root.current)];
    return () => off.forEach((fn) => fn?.());
  }, [onMount]);

  return (
    <div className="ledger" data-theme={theme} ref={root}>
      <LedgerHeader theme={theme} onToggleTheme={toggleTheme} />
      {children}
      {footer}
    </div>
  );
}
