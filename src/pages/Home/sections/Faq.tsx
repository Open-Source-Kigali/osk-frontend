import { useState } from "react";
import { QUESTIONS } from "@/constants/ledger";
import { BrandMark } from "./LedgerHeader";

const OPEN_ICON = (
  <svg className="state" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><circle className="dot" cx="12" cy="12" r="2" /><path className="tick" d="m8 12.5 3 3 5.5-6" /></svg>
);

export default function Faq() {
  const [tab, setTab] = useState<"open" | "closed">("open");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [closed, setClosed] = useState<Set<number>>(new Set());
  const with_ = (set: Set<number>, k: number, on: boolean) => { const next = new Set(set); if (on) next.add(k); else next.delete(k); return next; };

  const toggle = (k: number) => {
    const opening = !expanded.has(k);
    setExpanded((s) => with_(s, k, opening));
    // A question being read stays on the Open tab until it is folded away, so answers never vanish mid-sentence.
    if (opening) window.setTimeout(() => setClosed((s) => with_(s, k, true)), 500);
  };
  const reopen = (k: number) => {
    setExpanded((s) => with_(s, k, false));
    setClosed((s) => with_(s, k, false));
    setTab("open");
  };
  const text = (k: number) => { const q = QUESTIONS[k]; return `${q.question} ${q.labels.join(" ")} ${q.answer}`.toLowerCase(); };
  const visible = QUESTIONS.map((_, k) => k).filter((k) => {
    if (query.trim()) return text(k).includes(query.trim().toLowerCase());
    return tab === "closed" ? closed.has(k) : !closed.has(k) || expanded.has(k);
  });
  const empty = query ? "No question matches that. Ask it as a new issue."
    : tab === "open" ? "Every question is closed. You are ready for your first issue." : "Nothing closed yet. Open a question to read its answer.";

  return (
    <section className="sec" id="faq">
      <div className="wrap">
        <div className="tree-head">
          <h2 className="display">Open issues,<br /><em>closed <span className="mark" data-mark="circle">fast.</span></em></h2>
          <p>The questions everyone asks first. Open one and it closes itself.</p>
        </div>
        <div className="issue-bar">
          <label>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 5 5" /></svg>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search questions" aria-label="Search questions" />
          </label>
          <a className="btn solid" href="https://github.com/Open-Source-Kigali/osk-frontend/issues/new" target="_blank" rel="noopener">New issue <span aria-hidden="true">↗</span></a>
        </div>
        <div className="issue-box">
          <div className="issue-tabs">
            {(["open", "closed"] as const).map((t) => (
              <button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setQuery(""); setExpanded(new Set()); }}>
                {OPEN_ICON}{t === "open" ? "Open" : "Closed"} <span>{t === "open" ? QUESTIONS.length - closed.size : closed.size}</span>
              </button>
            ))}
          </div>
          <ul>
            {visible.map((k) => {
              const q = QUESTIONS[k], isOpen = expanded.has(k), done = closed.has(k);
              return (
                <li key={k} className={`issue${isOpen ? " expanded" : ""}${done ? " done" : ""}`}>
                  <h3><button aria-expanded={isOpen} aria-controls={`issue-${k}`} onClick={() => toggle(k)}>
                    {OPEN_ICON}
                    <span className="ask"><b>{q.question}</b> {q.labels.map((l) => <i key={l}>{l}</i>)}<small>#{k + 1} <em>{done ? "closed as answered" : "open, waiting for you to read it"}</em></small></span>
                    <span className="replies" aria-label="1 answer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>1</span>
                  </button></h3>
                  <div className="thread" id={`issue-${k}`}><div inert={!isOpen}>
                    <article><header><BrandMark /><b>Open Source Kigali</b> answered</header><p>{q.answer}</p></article>
                    <footer>{OPEN_ICON}<span>Closed as answered</span><button className="reopen" onClick={() => reopen(k)}>Reopen</button></footer>
                  </div></div>
                </li>
              );
            })}
          </ul>
          {!visible.length && <p className="issue-empty" aria-live="polite">{empty}</p>}
        </div>
      </div>
    </section>
  );
}
