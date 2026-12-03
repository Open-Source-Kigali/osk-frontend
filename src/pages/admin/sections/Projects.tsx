import { useCallback, useState } from "react";
import { admin } from "@/api";
import type { AdminProject } from "@/types";
import { PROJECT_STATUSES } from "@/constants/admin";
import { useList } from "../ui/useList";
import { useToast } from "../ui/Toast";
import ListState from "../ui/ListState";
import Drawer from "../ui/Drawer";
import Field from "../ui/Field";
import Empty from "../ui/Empty";
import { prepare } from "../ui/form";

const repoUrl = (owner: string, name: string) => `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

function readRepo(box: HTMLElement) {
  const value = (name: string) => box.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value.trim() ?? "";
  return { owner: value("repoOwner"), name: value("repoName") };
}

type Editing = { mode: "closed" } | { mode: "new" } | { mode: "edit"; project: AdminProject };

export default function Projects() {
  const toast = useToast();
  const load = useCallback(() => admin.projects(), []);
  const { state, reload } = useList(load);
  const [editing, setEditing] = useState<Editing>({ mode: "closed" });
  const [busy, setBusy] = useState(false);
  const current = editing.mode === "edit" ? editing.project : null;
  const [repo, setRepo] = useState({ owner: "", name: "" });
  const open = (next: Editing) => {
    setRepo(next.mode === "edit" ? { owner: next.project.repoOwner, name: next.project.repoName } : { owner: "Open-Source-Kigali", name: "" });
    setEditing(next);
  };

  const save = async (form: FormData) => {
    setBusy(true);
    try {
      await admin.saveProject(prepare(form), current?.id);
      toast("ok", current ? `${current.repoName} updated` : "Repo is now tracked");
      setEditing({ mode: "closed" });
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };
  const remove = async (project: AdminProject) => {
    if (!window.confirm(`Stop tracking ${project.repoOwner}/${project.repoName}? The GitHub repo is not touched.`)) return;
    try {
      await admin.deleteProject(project.id);
      toast("ok", "Repo removed from the site");
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <>
      <header className="stage-head split">
        <div><p className="mono crumb">projects/</p><h1>Repos</h1></div>
        <button className="primary" onClick={() => open({ mode: "new" })}>Track a repo</button>
      </header>
      <ListState state={state} onRetry={reload}>
        {(projects) =>
          projects.length === 0 ? (
            <Empty title="No repos tracked" text="Add a repo and the API pulls its stars, issues and contributors from GitHub." />
          ) : (
            <ul className="cards">
              {projects.map((p) => (
                <li key={p.id} className="card">
                  <div className="card-head">
                    <span className="lang" style={{ background: p.langColor ?? "var(--muted)" }} />
                    <a className="mono repo-link" href={repoUrl(p.repoOwner, p.repoName)} target="_blank" rel="noreferrer">{p.repoOwner}/<strong>{p.repoName}</strong> ↗</a>
                    <span className={`tag status-${p.status}`}>{p.status}</span>
                  </div>
                  <p>{p.tagline ?? p.ghDescription ?? "No tagline yet."}</p>
                  <dl className="mono">
                    <div><dt>stars</dt><dd>{p.ghStars}</dd></div>
                    <div><dt>issues</dt><dd>{p.ghOpenIssues}</dd></div>
                    <div><dt>prs</dt><dd>{p.ghPullRequests}</dd></div>
                    <div><dt>people</dt><dd>{p.ghContributors}</dd></div>
                  </dl>
                  <div className="row-actions">
                    {p.featured && <span className="tag">featured</span>}
                    <button className="ghost" onClick={() => open({ mode: "edit", project: p })}>Edit</button>
                    <button className="ghost danger" onClick={() => remove(p)}>Untrack</button>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </ListState>
      <Drawer title={current ? `Edit ${current.repoName}` : "Track a repo"} open={editing.mode !== "closed"} busy={busy} submitLabel={current ? "Save changes" : "Track repo"} onClose={() => setEditing({ mode: "closed" })} onSubmit={save}>
        <div className="pair" onInput={(e) => setRepo(readRepo(e.currentTarget))}>
          <Field label="Owner" name="repoOwner" required defaultValue={current?.repoOwner ?? "Open-Source-Kigali"} />
          <Field label="Repo" name="repoName" required defaultValue={current?.repoName ?? ""} />
        </div>
        {repo.name && <a className="mono repo-link" href={repoUrl(repo.owner, repo.name)} target="_blank" rel="noreferrer">github.com/{repo.owner}/{repo.name} ↗</a>}
        <Field label="Slug" name="slug" required pattern="[a-z]+(-[a-z]+)*" hint="Lowercase letters and hyphens, used in the URL" defaultValue={current?.slug ?? ""} />
        <Field label="Tagline" name="tagline" required defaultValue={current?.tagline ?? ""} />
        <div className="pair">
          <Field label="Category" name="category" required placeholder="cli, web, api" defaultValue={current?.category ?? ""} />
          <Field label="Status" name="status" options={PROJECT_STATUSES} defaultValue={current?.status ?? "active"} />
        </div>
        <div className="pair">
          <Field label="Maintainer" name="maintainer" placeholder="GitHub username" defaultValue={current?.maintainer ?? ""} />
          <Field label="Language colour" name="langColor" placeholder="#3178c6" defaultValue={current?.langColor ?? ""} />
        </div>
        <Field label="Preview image" name="file" type="file" accept="image/*" required={!current} hint={current ? "Leave empty to keep the current image" : "Required"} />
        <Field label="Featured on the home page" name="featured" type="checkbox" defaultValue={current?.featured ? "on" : ""} />
      </Drawer>
    </>
  );
}
