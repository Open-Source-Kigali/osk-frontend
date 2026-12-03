import { useEffect, useRef, useState } from "react";
import type { LedgerRepo } from "@/types";
import { GITHUB_ORG } from "@/constants/ledger";
import { mountTree } from "../ledger/tree";

const FIRST = 3;

interface Props {
  repos: LedgerRepo[] | null;
}

export default function Repos({ repos }: Props) {
  const panel = useRef<HTMLDivElement>(null), section = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const shown = repos ? (open ? repos : repos.slice(0, FIRST)) : null;

  useEffect(() => {
    const root = panel.current?.closest<HTMLElement>(".ledger");
    if (!panel.current || !root || !shown) return;
    return mountTree(panel.current, shown, root);
  }, [shown]);

  const toggle = () => {
    setOpen(!open);
    if (open) section.current?.scrollIntoView({ block: "start" });
  };

  return (
    <section className="sec" id="projects" ref={section}>
      <div className="wrap">
        <div className="tree-head">
          <h2 className="display">Fresh off main.<br /><em>And <span className="mark" data-mark="circle">who</span> pushed it.</em></h2>
          <p>Our repos sorted by last commit, and everyone who has a commit in them.</p>
        </div>
        <div className="panel" ref={panel}>{!repos && <p className="muted loading">Reading the commit log&hellip;</p>}</div>
        <div className="more-row">
          {repos && repos.length > FIRST && (
            <button className="btn solid" onClick={toggle} aria-expanded={open}>{open ? "Show fewer" : `View ${repos.length - FIRST} more repos`}</button>
          )}
          <a className="btn" href={`https://github.com/${GITHUB_ORG}?tab=repositories`} target="_blank" rel="noopener">All on GitHub <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>
  );
}
