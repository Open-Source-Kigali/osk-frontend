import { useCallback, useState, type DragEvent } from "react";
import { admin } from "@/api";
import type { ApplicationStatus, PartnerApplication } from "@/types";
import { APPLICATION_COLUMNS } from "@/constants/admin";
import { useList } from "../ui/useList";
import { useToast } from "../ui/Toast";
import ListState from "../ui/ListState";

export default function Applications() {
  const toast = useToast();
  const load = useCallback(() => admin.applications(), []);
  const { state, reload } = useList(load);
  const [open, setOpen] = useState<string | null>(null);
  const [over, setOver] = useState<ApplicationStatus | null>(null);

  const move = async (id: string, status: ApplicationStatus) => {
    try {
      await admin.moveApplication(id, status);
      toast("ok", `Moved to ${status}`);
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Move failed");
    }
  };
  const remove = async (app: PartnerApplication) => {
    if (!window.confirm(`Delete the application from ${app.organisationName}? This cannot be undone.`)) return;
    try {
      await admin.deleteApplication(app.id);
      toast("ok", "Application deleted");
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Delete failed");
    }
  };
  const drop = (status: ApplicationStatus) => (e: DragEvent) => {
    e.preventDefault();
    setOver(null);
    const id = e.dataTransfer.getData("text/plain");
    if (id) void move(id, status);
  };

  return (
    <>
      <header className="stage-head">
        <p className="mono crumb">partners/inbox</p>
        <h1>Partner inbox</h1>
        <p className="lede">Applications from the partner form. Drag a card between columns, or open it to read the pitch.</p>
      </header>
      <ListState state={state} onRetry={reload}>
        {(apps) => (
          <div className="board">
            {APPLICATION_COLUMNS.map((column) => {
              const cards = apps.filter((a) => a.status === column);
              return (
                <section key={column} className={`column${over === column ? " over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(column); }} onDragLeave={() => setOver(null)} onDrop={drop(column)}>
                  <h2>{column} <span className="mono muted">{cards.length}</span></h2>
                  {cards.length === 0 && <p className="column-empty mono">nothing here</p>}
                  {cards.map((a) => (
                    <article key={a.id} className="ticket" draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", a.id)}>
                      <button className="ticket-head" onClick={() => setOpen(open === a.id ? null : a.id)} aria-expanded={open === a.id}>
                        <img src={a.organisationLogoUrl} alt="" loading="lazy" />
                        <span><b>{a.organisationName}</b><small>{a.partnershipTier} · {a.country}</small></span>
                      </button>
                      {open === a.id && (
                        <div className="ticket-body">
                          <p>{a.description}</p>
                          <dl>
                            <dt>Offers</dt><dd>{a.organisationOffer}</dd>
                            {a.projectIdea && <><dt>Idea</dt><dd>{a.projectIdea}</dd></>}
                            <dt>Contact</dt><dd>{a.fullName}, {a.jobTitle} · <a href={`mailto:${a.workEmail}`}>{a.workEmail}</a></dd>
                            <dt>Website</dt><dd><a href={a.website} target="_blank" rel="noreferrer">{a.website}</a></dd>
                          </dl>
                          <div className="row">
                            <select value={a.status} onChange={(e) => move(a.id, e.target.value as ApplicationStatus)} aria-label="Status">
                              {APPLICATION_COLUMNS.map((c) => <option key={c}>{c}</option>)}
                            </select>
                            <button className="ghost danger" onClick={() => remove(a)}>Delete</button>
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </section>
              );
            })}
          </div>
        )}
      </ListState>
    </>
  );
}
