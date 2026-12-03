import { useEffect, useState } from "react";
import { admin } from "@/api";
import type { AdminSection } from "@/types";
import { GREETINGS } from "@/constants/admin";
import { useToast } from "../ui/Toast";

interface Tally {
  section: AdminSection;
  label: string;
  value: number | null;
  nudge: string;
}

const pick = <T,>(r: PromiseSettledResult<T[]>) => (r.status === "fulfilled" ? r.value.length : null);

export default function Overview({ go }: { go: (s: AdminSection) => void }) {
  const toast = useToast();
  const [tallies, setTallies] = useState<Tally[] | null>(null);
  const [upcoming, setUpcoming] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [greeting] = useState(() => GREETINGS[Math.floor(Math.random() * GREETINGS.length)] ?? "Ship it");

  useEffect(() => {
    Promise.allSettled([admin.reviews("PENDING"), admin.applications(), admin.events(), admin.projects(), admin.members()]).then(([reviews, apps, events, projects, members]) => {
      const pending = apps.status === "fulfilled" ? apps.value.filter((a) => a.status === "Pending").length : null;
      setUpcoming(events.status === "fulfilled" ? events.value.filter((e) => new Date(e.date) > new Date()).length : null);
      setTallies([
        { section: "reviews", label: "voices waiting for review", value: pick(reviews), nudge: "Review" },
        { section: "applications", label: "partner applications pending", value: pending, nudge: "Triage" },
        { section: "events", label: "events on the calendar", value: pick(events), nudge: "Plan" },
        { section: "projects", label: "repos tracked", value: pick(projects), nudge: "Manage" },
        { section: "members", label: "members signed up", value: pick(members), nudge: "Browse" },
      ]);
    });
  }, []);

  const refresh = async (what: "projects" | "contributors") => {
    setBusy(what);
    try {
      await (what === "projects" ? admin.refreshProjects() : admin.refreshContributors());
      toast("ok", `Pulled fresh ${what} from GitHub`);
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Refresh failed");
    } finally {
      setBusy(null);
    }
  };

  const inbox = tallies ? (tallies[0]?.value ?? 0) + (tallies[1]?.value ?? 0) : 0;

  return (
    <>
      <header className="stage-head">
        <p className="mono crumb">~/osk on <span className="accent">main</span></p>
        <h1>{greeting}.</h1>
        <p className="lede">{tallies === null ? "Counting…" : inbox === 0 ? "Nothing needs you right now. Working tree clean." : `${inbox} thing${inbox === 1 ? "" : "s"} waiting on you${upcoming ? `, and ${upcoming} upcoming event${upcoming === 1 ? "" : "s"}` : ""}.`}</p>
      </header>
      <section className="tallies">
        {(tallies ?? Array.from({ length: 5 }, () => null)).map((t, i) =>
          t ? (
            <button key={t.section} className="tally" onClick={() => go(t.section)}>
              <b>{t.value ?? "—"}</b>
              <span>{t.label}</span>
              <small className="mono">{t.nudge} →</small>
            </button>
          ) : (
            <div key={i} className="tally ghosted" />
          ),
        )}
      </section>
      <section className="panel">
        <h2>Sync with GitHub</h2>
        <p>Repo stats and contributors are cached by the API. Pull them again after a big merge day.</p>
        <div className="row">
          <button className="ghost" disabled={busy !== null} onClick={() => refresh("projects")}>{busy === "projects" ? "Fetching…" : "git fetch projects"}</button>
          <button className="ghost" disabled={busy !== null} onClick={() => refresh("contributors")}>{busy === "contributors" ? "Fetching…" : "git fetch contributors"}</button>
        </div>
      </section>
    </>
  );
}
