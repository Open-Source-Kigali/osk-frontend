import { useCallback, useEffect, useRef } from "react";
import type { Commit } from "@/types";
import SEO from "@/components/SEO";
import { PAGE_SEO } from "@/config/seo";
import { useLedger } from "@/hooks/useLedger";
import { mountCounters, mountSectionLight } from "./ledger/effects";
import LedgerShell from "./LedgerShell";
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

const HomePage = () => {
  const root = useRef<HTMLDivElement | null>(null);
  const state = useLedger();
  const data = state.status === "ready" ? state.data : null;
  const urlOf = useCallback((c: Commit) => data?.repos.find((r) => r.id === c.repo)?.url.concat(`/commit/${c.sha}`) ?? "#", [data]);

  const lightSections = useCallback((el: HTMLDivElement) => {
    root.current = el;
    return mountSectionLight(el);
  }, []);
  useEffect(() => (root.current && data ? mountCounters(root.current) : undefined), [data]);

  return (
    <LedgerShell onMount={lightSections} footer={<LedgerFooter commits={data?.commits ?? []} urlOf={urlOf} />}>
      <SEO {...PAGE_SEO.home} />
      <Hero data={data} />
      <About />
      <Repos repos={data?.repos ?? null} />
      <Join issues={data?.issues ?? []} />
      <Calendar />
      <Photos />
      <Voices voices={data?.voices ?? []} />
      <Wall commits={data?.commits ?? []} />
      <Upstream />
      <Faq />
    </LedgerShell>
  );
};

export default HomePage;
