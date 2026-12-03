import { useEffect, useMemo, useRef } from "react";
import type { LedgerData } from "@/types";
import { historyFrom, mountField } from "../ledger/field";
import { mountLive } from "../ledger/live";

const ICONS = {
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  pr: "M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6M18 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M13 6h3a2 2 0 0 1 2 2v7M6 9v12",
  repo: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20",
  pulse: "M22 12h-4l-3 9L9 3l-3 9H2",
};

interface Props {
  data: LedgerData | null;
}

export default function Hero({ data }: Props) {
  const host = useRef<HTMLElement>(null), lede = useRef<HTMLParagraphElement>(null);
  const history = useMemo(() => historyFrom(data?.commits.map((c) => c.date) ?? []), [data]);

  useEffect(() => {
    const root = host.current?.closest<HTMLElement>(".ledger");
    if (!host.current || !root) return;
    return mountField(host.current, history, root);
  }, [history]);

  useEffect(() => {
    if (!lede.current || !data) return;
    return mountLive(lede.current, data.pulls);
  }, [data]);

  return (
    <section className="hero" id="hero" ref={host}>
      <canvas />
      <div className="hero-body wrap">
        <div className="hero-main">
          <h1>
            <span className="l1">Kigali ships </span>
            <span className="l2">in the <span className="mark" data-mark="swoop">open.</span></span>
          </h1>
          <p className="lede" ref={lede}>Developers, designers and writers building open source from Rwanda.</p>
          <div className="actions">
            <a className="btn solid" href="#join">Start contributing <span aria-hidden="true">&rarr;</span></a>
            <a className="btn" href="#projects">Browse projects <span aria-hidden="true">&darr;</span></a>
          </div>
        </div>
        <div className="stats" data-no-tip>
          {(data?.stats ?? []).map((s) => (
            <div className="stat" key={s.label}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[s.icon]} /></svg>
              <b data-n={s.value}>0</b>
              <small className="mono">{s.label}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
