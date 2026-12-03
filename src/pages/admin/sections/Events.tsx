import { useCallback, useState } from "react";
import { admin } from "@/api";
import type { AdminEvent } from "@/types";
import { EVENT_CATEGORIES, EVENT_MODES } from "@/constants/admin";
import { useList } from "../ui/useList";
import { useToast } from "../ui/Toast";
import ListState from "../ui/ListState";
import Drawer from "../ui/Drawer";
import Field from "../ui/Field";
import Empty from "../ui/Empty";
import { prepare } from "../ui/form";

type Editing = { mode: "closed" } | { mode: "new" } | { mode: "edit"; event: AdminEvent };

const toLocal = (iso: string | null) => (iso ? new Date(iso).toISOString().slice(0, 16) : "");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit" });
const month = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "short" });

export default function Events() {
  const toast = useToast();
  const load = useCallback(() => admin.events(), []);
  const { state, reload } = useList(load);
  const [editing, setEditing] = useState<Editing>({ mode: "closed" });
  const [busy, setBusy] = useState(false);
  const current = editing.mode === "edit" ? editing.event : null;

  const save = async (form: FormData) => {
    setBusy(true);
    try {
      await admin.saveEvent(prepare(form), current?.id);
      toast("ok", current ? "Event updated" : "Event added to the calendar");
      setEditing({ mode: "closed" });
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };
  const remove = async (event: AdminEvent) => {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    try {
      await admin.deleteEvent(event.id);
      toast("ok", "Event deleted");
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <>
      <header className="stage-head split">
        <div><p className="mono crumb">events/</p><h1>Calendar</h1></div>
        <button className="primary" onClick={() => setEditing({ mode: "new" })}>New event</button>
      </header>
      <ListState state={state} onRetry={reload}>
        {(events) =>
          events.length === 0 ? (
            <Empty title="No events yet" text="Weekly sessions show on the site already. Add hackathons and meetups here." />
          ) : (
            <ul className="rows">
              {[...events].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
                <li key={e.id} className={new Date(e.date) < new Date() ? "past" : ""}>
                  <div className="date-chip"><b>{day(e.date)}</b><small>{month(e.date)}</small></div>
                  <div className="row-main">
                    <b>{e.title}{e.featured && <span className="tag">featured</span>}</b>
                    <small>{[e.category, e.mode, e.location].filter(Boolean).join(" · ")}</small>
                  </div>
                  <span className="mono muted">{e.registered}{e.capacity ? `/${e.capacity}` : ""} going</span>
                  <div className="row-actions">
                    <button className="ghost" onClick={() => setEditing({ mode: "edit", event: e })}>Edit</button>
                    <button className="ghost danger" onClick={() => remove(e)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </ListState>
      <Drawer title={current ? `Edit ${current.title}` : "New event"} open={editing.mode !== "closed"} busy={busy} submitLabel={current ? "Save changes" : "Create event"} onClose={() => setEditing({ mode: "closed" })} onSubmit={save}>
        <Field label="Title" name="title" required defaultValue={current?.title ?? ""} />
        <Field label="Tagline" name="tagline" defaultValue={current?.tagline ?? ""} />
        <Field label="Description" name="description" multiline required defaultValue={current?.description ?? ""} />
        <div className="pair">
          <Field label="Category" name="category" options={EVENT_CATEGORIES} defaultValue={current?.category ?? "meetup"} />
          <Field label="Mode" name="mode" options={EVENT_MODES} defaultValue={current?.mode ?? "in-person"} />
        </div>
        <div className="pair">
          <Field label="Starts" name="date" type="datetime-local" required defaultValue={toLocal(current?.date ?? null)} />
          <Field label="Ends" name="endDate" type="datetime-local" defaultValue={toLocal(current?.endDate ?? null)} />
        </div>
        <div className="pair">
          <Field label="Time label" name="timeLabel" placeholder="6 PM – 8 PM" defaultValue={current?.timeLabel ?? ""} />
          <Field label="Capacity" name="capacity" type="number" min={0} defaultValue={current?.capacity ?? ""} />
        </div>
        <Field label="Location" name="location" required defaultValue={current?.location ?? ""} />
        <Field label="Speakers" name="speakers" hint="Comma separated" defaultValue={current?.speakers?.join(", ") ?? ""} />
        <Field label="Register URL" name="registerUrl" type="url" defaultValue={current?.registerUrl ?? ""} />
        <Field label="Cover image" name="file" type="file" accept="image/*" required={!current} hint={current ? "Leave empty to keep the current image" : "Required"} />
        <Field label="Featured on the home page" name="featured" type="checkbox" defaultValue={current?.featured ? "on" : ""} />
      </Drawer>
    </>
  );
}
