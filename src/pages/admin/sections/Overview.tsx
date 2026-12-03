import { useCallback, useState } from "react";
import { admin } from "@/api";
import type { AdminInsights, AdminSection } from "@/types";
import { useToast } from "../ui/Toast";
import TrafficChart from "../ui/TrafficChart";
import BarList from "../ui/BarList";
import Delta from "../ui/Delta";
import { useList } from "../ui/useList";

type Todo = { id: string; count: string; text: string; action: string; section?: AdminSection };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const daysUntil = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));

function todos(data: AdminInsights): Todo[] {
  const list: Todo[] = [];
  const { inbox, projects, events } = data;
  if (inbox.pendingReviews) list.push({ id: "reviews", count: String(inbox.pendingReviews), text: `${plural(inbox.pendingReviews, "voice")} waiting for review`, action: "Review", section: "reviews" });
  if (inbox.pendingApplications) list.push({ id: "apps", count: String(inbox.pendingApplications), text: `partner application${inbox.pendingApplications === 1 ? "" : "s"} pending${inbox.oldestPendingApplicationDays ? `, oldest ${plural(inbox.oldestPendingApplicationDays, "day")}` : ""}`, action: "Triage", section: "applications" });
  if (events.upcoming.length === 0) list.push({ id: "events", count: "0", text: `events on the calendar${events.daysSinceLastEvent !== null ? `, last one ${plural(events.daysSinceLastEvent, "day")} ago` : ""}`, action: "Plan one", section: "events" });
  if (projects.stale.length) list.push({ id: "stale", count: String(projects.stale.length), text: `repo${projects.stale.length === 1 ? "" : "s"} with no push in 60 days: ${projects.stale.map((s) => s.repoName).join(", ")}`, action: "Check", section: "projects" });
  return list;
}

export default function Overview({ go }: { go: (s: AdminSection) => void }) {
  const toast = useToast();
  const load = useCallback(() => admin.insights().then((d) => [d]), []);
  const { state, reload } = useList(load);
  const [busy, setBusy] = useState<string | null>(null);

  const refresh = async (what: "projects" | "contributors") => {
    setBusy(what);
    try {
      await (what === "projects" ? admin.refreshProjects() : admin.refreshContributors());
      toast("ok", `Pulled fresh ${what} from GitHub`);
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Refresh failed");
    } finally {
      setBusy(null);
    }
  };

  if (state.status === "loading") return <div className="skeleton" aria-busy="true">{Array.from({ length: 4 }, (_, i) => <i key={i} />)}</div>;
  if (state.status === "error") return <div className="empty"><b>Couldn't load insights</b><p>{state.message}</p><button className="ghost" onClick={reload}>Retry</button></div>;
  const data = state.items[0];
  if (!data) return null;

  const { traffic, community, events, projects } = data;
  const list = todos(data);
  const avgVisitors = Math.round(traffic.visitorDays30 / 30);
  const levels = (["beginner", "intermediate", "advanced"] as const).map((l) => ({ label: l, value: community.byLevel[l] ?? 0 }));

  return (
    <>
      <header className="stage-head">
        <p className="mono crumb">~/osk · {new Date(data.generatedAt).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1>Overview</h1>
      </header>

      <section className="todo">
        <h2>{list.length ? `Needs you (${list.length})` : "Nothing needs you"}</h2>
        {list.length === 0 ? <p className="muted">Inbox empty, calendar filled, repos moving.</p> : (
          <ul>
            {list.map((t) => (
              <li key={t.id}>
                <b>{t.count}</b>
                <span>{t.text}</span>
                {t.section && <button className="ghost" onClick={() => t.section && go(t.section)}>{t.action} →</button>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel traffic">
        <div className="panel-head">
          <div>
            <h2>Site visits</h2>
            <p className="muted small">Last 30 days. Bots excluded, no cookies, no IPs stored.</p>
          </div>
          <div className="hero-num"><b>{traffic.last30.toLocaleString()}</b><Delta now={traffic.last30} before={traffic.previous30} /></div>
        </div>
        {traffic.last30 === 0 ? <p className="muted">No visits recorded yet. Counts start once the site calls <code>POST /api/visits</code>.</p> : (
          <>
            <dl className="kpis">
              <div><dt>Today</dt><dd>{traffic.today}</dd></div>
              <div><dt>Last 7 days</dt><dd>{traffic.last7}</dd></div>
              <div><dt>Unique visitors a day</dt><dd>{avgVisitors}</dd></div>
              <div><dt>On mobile</dt><dd>{Math.round(traffic.mobileShare * 100)}%</dd></div>
            </dl>
            <TrafficChart days={traffic.daily} />
          </>
        )}
      </section>

      <div className="panels">
        <section className="panel">
          <h2>Top pages</h2>
          <BarList rows={traffic.topPages.map((p) => ({ label: p.path, value: p.visits }))} empty="No page views yet." />
        </section>
        <section className="panel">
          <h2>Where visitors come from</h2>
          <BarList rows={traffic.topReferrers.map((r) => ({ label: r.host, value: r.visits }))} empty="Mostly direct visits so far." />
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Members</h2>
            <div className="hero-num small"><b>{community.members}</b><small className="muted">+{community.newMembers30} in 30 days</small></div>
          </div>
          <Delta now={community.newMembers30} before={community.previousNewMembers30} unit="sign-ups vs previous 30 days" />
          <BarList rows={levels} empty="No members yet." />
        </section>

        <section className="panel">
          <h2>Coming up</h2>
          {events.upcoming.length === 0 ? <p className="muted small">Nothing scheduled.</p> : (
            <ul className="upcoming">
              {events.upcoming.map((e) => (
                <li key={e.id}>
                  <div><b>{e.title}</b><small className="muted">in {plural(daysUntil(e.date), "day")}</small></div>
                  {e.capacity ? (
                    <div className="meter" role="meter" aria-valuenow={e.registered} aria-valuemax={e.capacity} aria-label={`${e.registered} of ${e.capacity} seats`}>
                      <i style={{ width: `${Math.min(100, (e.registered / e.capacity) * 100)}%` }} />
                      <small className="mono">{e.registered}/{e.capacity}</small>
                    </div>
                  ) : <small className="mono muted">{e.registered} going</small>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel wide">
          <div className="panel-head">
            <div>
              <h2>Repos</h2>
              <p className="muted small">{projects.lastSyncedAt ? `GitHub data from ${new Date(projects.lastSyncedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}` : "Not synced with GitHub yet."}</p>
            </div>
            <div className="row">
              <button className="ghost" disabled={busy !== null} onClick={() => refresh("projects")}>{busy === "projects" ? "Fetching…" : "Sync repos"}</button>
              <button className="ghost" disabled={busy !== null} onClick={() => refresh("contributors")}>{busy === "contributors" ? "Fetching…" : "Sync contributors"}</button>
            </div>
          </div>
          <dl className="kpis">
            <div><dt>Tracked</dt><dd>{projects.total}</dd></div>
            <div><dt>Stars</dt><dd>{projects.stars}</dd></div>
            <div><dt>Open issues</dt><dd>{projects.openIssues}</dd></div>
            <div><dt>Open PRs</dt><dd>{projects.pullRequests}</dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}
