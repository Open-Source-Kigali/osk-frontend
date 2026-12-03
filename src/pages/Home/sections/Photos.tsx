import { useState } from "react";
import { PHOTOS } from "@/constants/ledger";

const FIRST = 5;

export default function Photos() {
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(0);
  const shown = PHOTOS.slice(0, all ? PHOTOS.length : FIRST);

  return (
    <section className="sec moss" id="photos">
      <div className="wrap">
        <div className="tree-head">
          <h2 className="display"><span className="mark" data-mark="circle">Offline</span> commits.</h2>
          <p>Weekly sessions, monthly meetups and quarterly hackathons in Kigali.</p>
        </div>
        <div className="strip" role="group" aria-label="Photos from our sessions and meetups">
          {shown.map((p, i) => (
            <button key={p.src} className={i === open ? "on" : ""} aria-label={p.alt} onPointerOver={() => setOpen(i)} onFocus={() => setOpen(i)} onClick={() => setOpen(i)}>
              <img src={p.src} alt="" loading="lazy" style={{ objectPosition: `${p.focus[0] * 100}% ${p.focus[1] * 100}%` }} />
            </button>
          ))}
        </div>
        <div className="more-row">
          <button className="btn solid" aria-expanded={all} onClick={() => { setAll(!all); setOpen(0); }}>{all ? "Show fewer" : `View ${PHOTOS.length - FIRST} more photos`}</button>
        </div>
      </div>
    </section>
  );
}
