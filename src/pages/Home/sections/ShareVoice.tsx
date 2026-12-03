import { useState } from "react";
import type { FormEvent } from "react";
import { postForm } from "@/lib/api";

type Status = { kind: "closed" } | { kind: "open" } | { kind: "sending" } | { kind: "sent" } | { kind: "failed"; message: string };

export default function ShareVoice() {
  const [status, setStatus] = useState<Status>({ kind: "closed" });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus({ kind: "sending" });
    try {
      await postForm("/reviews", form);
      setStatus({ kind: "sent" });
    } catch (err) {
      setStatus({ kind: "failed", message: err instanceof Error ? err.message : "Something went wrong. Please try again." });
    }
  };

  if (status.kind === "closed") {
    return <button className="btn share-open" onClick={() => setStatus({ kind: "open" })}>Share your story <span aria-hidden="true">&rarr;</span></button>;
  }
  if (status.kind === "sent") {
    return <p className="share-done" role="status">Thank you. Your story shows here once someone on the team has read it.</p>;
  }

  return (
    <form className="ledger-form share" onSubmit={submit}>
      <div className="pair">
        <label>Name<input name="name" required maxLength={200} autoComplete="name" /></label>
        <label>Role<input name="role" required maxLength={200} placeholder="Student, frontend dev, designer…" /></label>
      </div>
      <label>What has OSK meant to you?<textarea name="message" required maxLength={2000} rows={4} /></label>
      <label>A photo of you<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
      {status.kind === "failed" && <p className="form-error" role="alert">{status.message}</p>}
      <div className="share-actions">
        <button className="btn solid" disabled={status.kind === "sending"}>{status.kind === "sending" ? "Sending…" : "Send"} <span aria-hidden="true">&rarr;</span></button>
        <button type="button" className="btn" onClick={() => setStatus({ kind: "closed" })}>Cancel</button>
      </div>
    </form>
  );
}
