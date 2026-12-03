import { useEffect, useRef, useState } from "react";
import { FaDiscord, FaGithub, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { JOIN_CHANNELS } from "@/constants/ledger";

const ICONS = { whatsapp: FaWhatsapp, discord: FaDiscord, x: FaXTwitter, github: FaGithub };

export default function JoinMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className="cell join" ref={root}>
      <button aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)}>
        <b>Join<i className="long"> the community</i></b> <span aria-hidden="true">{open ? "×" : "→"}</span>
      </button>
      {open && (
        <ul className="join-menu">
          {JOIN_CHANNELS.map((c) => {
            const Icon = ICONS[c.id];
            return (
              <li key={c.id}>
                <a href={c.href} target="_blank" rel="noopener" onClick={() => setOpen(false)}>
                  <Icon aria-hidden="true" />
                  <span><b>{c.label}</b><small>{c.note}</small></span>
                  <i aria-hidden="true">↗</i>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
