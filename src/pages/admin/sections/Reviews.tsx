import { useCallback, useState } from "react";
import { admin } from "@/api";
import type { AdminReview, ReviewStatus } from "@/types";
import { useList } from "../ui/useList";
import { useToast } from "../ui/Toast";
import ListState from "../ui/ListState";
import Empty from "../ui/Empty";

const TABS: { status: ReviewStatus; label: string }[] = [
  { status: "PENDING", label: "Open" },
  { status: "APPROVED", label: "Merged" },
  { status: "REJECTED", label: "Closed" },
];

const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days < 1 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
};

export default function Reviews() {
  const toast = useToast();
  const [tab, setTab] = useState<ReviewStatus>("PENDING");
  const load = useCallback(() => admin.reviews(tab), [tab]);
  const { state, reload } = useList(load);
  const [leaving, setLeaving] = useState<string | null>(null);

  const decide = async (review: AdminReview, status: "APPROVED" | "REJECTED") => {
    setLeaving(review.id);
    try {
      await admin.moderateReview(review.id, status);
      toast("ok", status === "APPROVED" ? `Merged ${review.name}'s voice into main` : `Closed ${review.name}'s voice`);
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Moderation failed");
    } finally {
      setLeaving(null);
    }
  };

  return (
    <>
      <header className="stage-head">
        <p className="mono crumb">voices/pulls</p>
        <h1>Voices</h1>
        <p className="lede">What people say about OSK. Merged voices show in the carousel on the home page.</p>
      </header>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.status} role="tab" aria-selected={tab === t.status} className={tab === t.status ? "on" : ""} onClick={() => setTab(t.status)}>{t.label}</button>
        ))}
      </div>
      <ListState state={state} onRetry={reload}>
        {(reviews) =>
          reviews.length === 0 ? (
            <Empty title={tab === "PENDING" ? "No open voices" : "Nothing here yet"} text={tab === "PENDING" ? "Inbox zero. Go write some code." : "Decided voices land here."} />
          ) : (
            <ul className="pulls">
              {reviews.map((r) => (
                <li key={r.id} className={leaving === r.id ? "leaving" : ""}>
                  <img src={r.profileUrl} alt="" loading="lazy" />
                  <div className="pull-body">
                    <p className="pull-meta"><b>{r.name}</b> <span className="muted">{r.role} · opened {ago(r.createdAt)}</span></p>
                    <blockquote>{r.message}</blockquote>
                    {r.status === "PENDING" && (
                      <div className="row">
                        <button className="primary" disabled={leaving !== null} onClick={() => decide(r, "APPROVED")}>Approve and merge</button>
                        <button className="ghost danger" disabled={leaving !== null} onClick={() => decide(r, "REJECTED")}>Close</button>
                      </div>
                    )}
                  </div>
                  <span className={`state state-${r.status.toLowerCase()}`}>{TABS.find((t) => t.status === r.status)?.label}</span>
                </li>
              ))}
            </ul>
          )
        }
      </ListState>
    </>
  );
}
