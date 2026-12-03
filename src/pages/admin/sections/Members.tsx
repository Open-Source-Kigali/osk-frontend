import { useCallback, useState } from "react";
import { admin } from "@/api";
import type { AdminMember } from "@/types";
import { useList } from "../ui/useList";
import { useToast } from "../ui/Toast";
import ListState from "../ui/ListState";
import Empty from "../ui/Empty";

export default function Members() {
  const toast = useToast();
  const load = useCallback(() => admin.members(), []);
  const { state, reload } = useList(load);
  const [query, setQuery] = useState("");

  const remove = async (member: AdminMember) => {
    if (!window.confirm(`Remove ${member.name}? This cannot be undone.`)) return;
    try {
      await admin.deleteMember(member.id);
      toast("ok", `${member.name} removed`);
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  const items = state.status === "ready" ? state.items : [];
  const count = (level: AdminMember["codingLevel"]) => items.filter((m) => m.codingLevel === level).length;

  return (
    <>
      <header className="stage-head split">
        <div><p className="mono crumb">git shortlog -sn</p><h1>Members</h1></div>
        <input className="search" type="search" placeholder="Filter by name or handle" value={query} onChange={(e) => setQuery(e.target.value)} />
      </header>
      {state.status === "ready" && items.length > 0 && (
        <p className="levels mono">{(["beginner", "intermediate", "advanced"] as const).map((l) => <span key={l}>{count(l)} {l}</span>)}</p>
      )}
      <ListState state={state} onRetry={reload}>
        {(members) => {
          const q = query.toLowerCase();
          const shown = members.filter((m) => `${m.name} ${m.githubUsername} ${m.orgName}`.toLowerCase().includes(q));
          return shown.length === 0 ? (
            <Empty title={members.length ? "No match" : "No members yet"} text={members.length ? "Try another name." : "Sign-ups from the community page show here."} />
          ) : (
            <ul className="rows">
              {shown.map((m) => (
                <li key={m.id}>
                  <img className="avatar" src={`https://avatars.githubusercontent.com/${m.githubUsername}?s=64`} alt="" loading="lazy" />
                  <div className="row-main">
                    <b>{m.name} <a className="mono muted" href={`https://github.com/${m.githubUsername}`} target="_blank" rel="noreferrer">@{m.githubUsername}</a></b>
                    <small title={m.joinReason}>{[m.orgName, m.joinReason].filter(Boolean).join(" · ")}</small>
                  </div>
                  <span className={`tag level-${m.codingLevel}`}>{m.codingLevel}</span>
                  <div className="row-actions"><button className="ghost danger" onClick={() => remove(m)}>Remove</button></div>
                </li>
              ))}
            </ul>
          );
        }}
      </ListState>
    </>
  );
}
