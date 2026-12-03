import { useCallback, useState } from "react";
import type { MouseEvent } from "react";
import { admin } from "@/api";
import type { ApiPhoto } from "@/types";
import { PHOTOS } from "@/constants/ledger";
import { useList } from "../ui/useList";
import { useToast } from "../ui/Toast";
import ListState from "../ui/ListState";
import Drawer from "../ui/Drawer";
import Field from "../ui/Field";

type Editing = { mode: "closed" } | { mode: "new" } | { mode: "edit"; photo: ApiPhoto };
type Focus = { x: number; y: number };

const round = (n: number) => Math.round(Math.min(1, Math.max(0, n)) * 100) / 100;

export default function Photos() {
  const toast = useToast();
  const load = useCallback(() => admin.photos(), []);
  const { state, reload } = useList(load);
  const [editing, setEditing] = useState<Editing>({ mode: "closed" });
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [focus, setFocus] = useState<Focus>({ x: 0.5, y: 0.5 });
  const current = editing.mode === "edit" ? editing.photo : null;

  const open = (next: Editing) => {
    setPreview(next.mode === "edit" ? next.photo.imageUrl : null);
    setFocus(next.mode === "edit" ? { x: next.photo.focusX, y: next.photo.focusY } : { x: 0.5, y: 0.5 });
    setEditing(next);
  };
  const close = () => {
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    setEditing({ mode: "closed" });
  };
  const pickFocus = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setFocus({ x: round((e.clientX - box.left) / box.width), y: round((e.clientY - box.top) / box.height) });
  };

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      toast("ok", done);
      reload();
      return true;
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Something went wrong");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (form: FormData) => {
    const alt = String(form.get("alt") ?? "").trim();
    const ok = current
      ? await run(() => admin.updatePhoto(current.id, { alt, focusX: focus.x, focusY: focus.y }), "Photo updated")
      : await run(() => {
          form.set("focusX", String(focus.x));
          form.set("focusY", String(focus.y));
          return admin.addPhoto(form);
        }, "Photo added to the home page");
    if (ok) close();
  };
  const move = (photos: ApiPhoto[], from: number, to: number) => {
    const ids = photos.map((p) => p.id);
    const [id] = ids.splice(from, 1);
    if (!id) return;
    ids.splice(to, 0, id);
    void run(() => admin.reorderPhotos(ids), "Order saved");
  };
  const importBundled = () => run(async () => {
    for (const p of PHOTOS) {
      const blob = await fetch(p.src).then((r) => r.blob());
      const form = new FormData();
      form.set("file", blob, p.src.split("/").pop() ?? "photo.jpg");
      form.set("alt", p.alt);
      form.set("focusX", String(p.focus[0]));
      form.set("focusY", String(p.focus[1]));
      await admin.addPhoto(form);
    }
  }, "The current photos are now editable");
  const remove = (photo: ApiPhoto) => {
    if (!window.confirm("Remove this photo from the home page? The stored image is deleted too.")) return;
    void run(() => admin.deletePhoto(photo.id), "Photo removed");
  };

  return (
    <>
      <header className="stage-head split">
        <div><p className="mono crumb">photos/</p><h1>Photos</h1><p className="lede">What the &ldquo;Offline commits&rdquo; strip on the home page shows, in this order. The first five show before &ldquo;View more&rdquo;.</p></div>
        <button className="primary" onClick={() => open({ mode: "new" })}>Add a photo</button>
      </header>
      <ListState state={state} onRetry={reload}>
        {(photos) => (
          <>
            {photos.length === 0 && (
              <div className="bundled">
                <p className="muted small">
                  The home page is showing these {PHOTOS.length} photos, which ship with the site. Import them once to reorder, re-caption or delete them here. Adding a new photo without importing replaces all of them.
                </p>
                <button className="primary" disabled={busy} onClick={() => void importBundled()}>{busy ? "Importing…" : `Import the ${PHOTOS.length} current photos`}</button>
                <ul className="photo-grid">
                  {PHOTOS.map((p) => (
                    <li key={p.src} className="card photo"><img src={p.src} alt={p.alt} loading="lazy" style={{ objectPosition: `${p.focus[0] * 100}% ${p.focus[1] * 100}%` }} /><p>{p.alt}</p></li>
                  ))}
                </ul>
              </div>
            )}
            <ul className="photo-grid">
              {photos.map((p, i) => (
                <li key={p.id} className="card photo">
                  <img src={p.imageUrl} alt={p.alt} loading="lazy" style={{ objectPosition: `${p.focusX * 100}% ${p.focusY * 100}%` }} />
                  <p>{p.alt}</p>
                  <div className="row-actions">
                    <span className="mono muted">#{i + 1}</span>
                    <button className="ghost" disabled={busy || i === 0} aria-label="Move earlier" onClick={() => move(photos, i, i - 1)}>←</button>
                    <button className="ghost" disabled={busy || i === photos.length - 1} aria-label="Move later" onClick={() => move(photos, i, i + 1)}>→</button>
                    <button className="ghost" onClick={() => open({ mode: "edit", photo: p })}>Edit</button>
                    <button className="ghost danger" onClick={() => remove(p)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </ListState>
      <Drawer title={current ? "Edit photo" : "Add a photo"} open={editing.mode !== "closed"} busy={busy} submitLabel={current ? "Save changes" : "Add photo"} onClose={close} onSubmit={save}>
        {!current && (
          <Field label="Image" name="file" type="file" accept="image/*" required
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
              setPreview(file ? URL.createObjectURL(file) : null);
            }} />
        )}
        {preview && (
          <div className="field">
            <span>Focus point <small className="muted">click the part that must stay in view when cropped</small></span>
            <button type="button" className="focus-pick" onClick={pickFocus}>
              <img src={preview} alt="" />
              <i style={{ left: `${focus.x * 100}%`, top: `${focus.y * 100}%` }} aria-hidden="true" />
            </button>
          </div>
        )}
        <Field label="Description" name="alt" required maxLength={160} hint="Read aloud by screen readers, e.g. Members working on laptops in a full room" defaultValue={current?.alt ?? ""} />
      </Drawer>
    </>
  );
}
