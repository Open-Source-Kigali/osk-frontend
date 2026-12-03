import { useCallback } from "react";
import { admin } from "@/api";
import type { AdminPartner } from "@/types";
import { useList } from "../ui/useList";
import { useToast } from "../ui/Toast";
import ListState from "../ui/ListState";
import Empty from "../ui/Empty";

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
        <p className="lede">The organisations backing OSK. New ones come in through the partner inbox.</p>
      </header>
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
