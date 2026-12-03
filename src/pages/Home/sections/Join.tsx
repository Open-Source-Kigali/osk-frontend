import { useState } from "react";
import type { OpenIssue } from "@/types";
import { GITHUB_ORG, JOIN_PEOPLE, JOIN_ROLES, JOIN_STEPS } from "@/constants/ledger";

type Role = (typeof JOIN_ROLES)[number]["id"];
const FIRST = 3, STEP = 6;
const has = (issue: OpenIssue, ...labels: string[]) => labels.some((l) => issue.labels.includes(l));
const FITS: Record<Exclude<Role, "people">, (i: OpenIssue) => boolean> = {
  interfaces: (i) => i.repo === "osk-frontend" || has(i, "area:web", "frontend"),
  apis: (i) => i.repo === "osk-backend" || has(i, "area:server", "backend"),
  tools: (i) => has(i, "area:agent", "area:cli", "cli"),
  docs: (i) => has(i, "documentation"),
  design: (i) => has(i, "design"),
};

interface Props {
  issues: OpenIssue[];
}

export default function Join({ issues }: Props) {
  const [role, setRole] = useState<Role>("interfaces");
  const [isNew, setIsNew] = useState(true);
  const [showing, setShowing] = useState(FIRST);
  const meeting = role === "people";
  const fitting = meeting ? [] : issues.filter(FITS[role]);
  const matched = fitting.filter((i) => has(i, "good first issue") === isNew);
  const list = matched.length ? matched : fitting;
  const pick = (next: Role) => { setRole(next); setShowing(FIRST); };

  const note = meeting ? "Start with the people. The code will follow."
    : list.length ? `${list.length} open ${list.length === 1 ? "issue" : "issues"} nobody has taken yet.`
    : "Nothing unclaimed here today. Browse everything that is open instead.";

  return (
    <section className="sec moss" id="join">
      <div className="wrap">
        <h2 className="sr">Get involved</h2>
        <p className="say">I want to{" "}
          <select value={role} onChange={(e) => pick(e.target.value as Role)} aria-label="What you want to do">
            {JOIN_ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
          {" "}and I&rsquo;m{" "}
          <select value={isNew ? "new" : "been"} onChange={(e) => { setIsNew(e.target.value === "new"); setShowing(FIRST); }} aria-label="Your experience">
            <option value="new">new to this</option>
            <option value="been">not new to this</option>
          </select>
        </p>
        <div className="picks" role="group" aria-label="What you want to do">
          {JOIN_ROLES.map((r) => (
            <button key={r.id} aria-pressed={r.id === role} onClick={() => pick(r.id)}>
              {r.label}{r.id !== "people" && <span>{issues.filter(FITS[r.id]).length}</span>}
            </button>
          ))}
        </div>
        <div className="starts-head">
          <p aria-live="polite">{note}</p>
          {!meeting && <a className="btn solid" href={`https://github.com/issues?q=org%3A${GITHUB_ORG}+is%3Aissue+is%3Aopen+no%3Aassignee`} target="_blank" rel="noopener">All open issues <span aria-hidden="true">↗</span></a>}
        </div>
        <ul className="starts">
          {meeting
            ? JOIN_PEOPLE.map((p) => <li key={p.title}><a href={p.href}><b>{p.title}</b><span className="mono">{p.detail}</span><i>&darr;</i></a></li>)
            : list.slice(0, showing).map((i) => (
              <li key={i.url}><a href={i.url} target="_blank" rel="noopener">
                <b>{i.title}{i.labels.filter((l) => l === "good first issue" || l === "help wanted").map((l) => <em key={l}>{l}</em>)}</b>
                <span className="mono">{i.repo} #{i.number}</span><i>↗</i>
              </a></li>
            ))}
        </ul>
        {!meeting && list.length > showing && <button className="more" onClick={() => setShowing(showing + STEP)}>Show {Math.min(list.length - showing, STEP)} more</button>}
        {!meeting && <ol className="steps">{JOIN_STEPS.map((s) => <li key={s.title}><b>{s.title}</b>{s.text}</li>)}</ol>}
      </div>
    </section>
  );
}
