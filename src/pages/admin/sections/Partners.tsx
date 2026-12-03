import { useCallback } from "react";
import { admin } from "@/api";
import type { AdminPartner } from "@/types";
import { useList } from "../ui/useList";
import { useToast } from "../ui/Toast";
import ListState from "../ui/ListState";
import Empty from "../ui/Empty";
import { PARTNERS } from "@/constants/partners";

export default function Partners() {
  const toast = useToast();
  const load = useCallback(() => admin.partners(), []);
  const { state, reload } = useList(load);

  const remove = async (partner: AdminPartner) => {
    if (!window.confirm(`Remove ${partner.name} from the partners list? This cannot be undone.`)) return;
    try {
      await admin.deletePartner(partner.id);
      toast("ok", `${partner.name} removed`);
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <>
      <header className="stage-head">
        <p className="mono crumb">partners/</p>
        <h1>Partners</h1>
        <p className="lede">The organisations backing OSK. The curated list is what the home page shows.</p>
      </header>
      <h2 className="group-title">On the home page <small className="mono muted">{PARTNERS.length} · src/constants/partners.ts</small></h2>
      <ul className="cards curated">
        {PARTNERS.map((p) => (
          <li key={p.id} className="card">
            <div className="card-head">
              {p.logo ? <img className="logo" src={p.logo} alt="" loading="lazy" /> : <span className="logo initials">{p.initials}</span>}
              <b>{p.name}</b>
              <span className="tag">since {p.since}</span>
            </div>
            <p>{p.collab}</p>
            <div className="row-actions">
              <a className="ghost" href={p.website} target="_blank" rel="noreferrer">Website ↗</a>
            </div>
          </li>
        ))}
      </ul>
      <p className="muted small curated-note">Edited in code for now. Changing this list needs a pull request to osk-frontend.</p>
      <h2 className="group-title">Added through the API</h2>
      <ListState state={state} onRetry={reload}>
        {(partners) =>
          partners.length === 0 ? (
            <Empty title="No partners listed" text="Approve someone in the partner inbox, then add them here." />
          ) : (
            <ul className="cards">
              {partners.map((p) => (
                <li key={p.id} className="card">
                  <div className="card-head">
                    <img className="logo" src={p.logoUrl} alt="" loading="lazy" />
                    <b>{p.name}</b>
                  </div>
                  <p>{p.description}</p>
                  <div className="row-actions">
                    <a className="ghost" href={p.websiteUrl} target="_blank" rel="noreferrer">Website ↗</a>
                    <button className="ghost danger" onClick={() => remove(p)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </ListState>
    </>
  );
}
