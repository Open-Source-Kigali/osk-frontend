import { useEffect, useRef, type FormEvent, type ReactNode } from "react";

interface Props {
  title: string;
  open: boolean;
  busy: boolean;
  submitLabel: string;
  onClose: () => void;
  onSubmit: (form: FormData) => void;
  children: ReactNode;
}

/** A side sheet holding one form. Esc or the backdrop closes it. */
export default function Drawer({ title, open, busy, submitLabel, onClose, onSubmit, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open && dialog.current?.open) dialog.current.close();
  }, [open]);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(new FormData(e.currentTarget));
  };
  return (
    <dialog ref={dialog} className="drawer" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      {open && (
        <form onSubmit={submit}>
          <header><h2>{title}</h2><button type="button" className="ghost" onClick={onClose} aria-label="Close">Esc</button></header>
          <div className="drawer-body">{children}</div>
          <footer>
            <button type="button" className="ghost" onClick={onClose}>Cancel</button>
            <button className="primary" disabled={busy}>{busy ? "Pushing…" : submitLabel}</button>
          </footer>
        </form>
      )}
    </dialog>
  );
}
