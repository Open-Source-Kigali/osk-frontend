import { useEffect, useState } from "react";
import { fetchPhotos } from "@/api";
import { PHOTOS } from "@/constants/ledger";

const FIRST = 5;
type Shot = { key: string; src: string; alt: string; x: number; y: number };
const BUNDLED: Shot[] = PHOTOS.map((p) => ({ key: p.src, src: p.src, alt: p.alt, x: p.focus[0], y: p.focus[1] }));

function usePhotos() {
  const [photos, setPhotos] = useState<Shot[]>(BUNDLED);
  useEffect(() => {
    let live = true;
    fetchPhotos()
      .then((list) => {
        if (live && list.length) setPhotos(list.map((p) => ({ key: p.id, src: p.imageUrl, alt: p.alt, x: p.focusX, y: p.focusY })));
      })
      .catch(() => { /* The bundled photos stay up when the API is unreachable. */ });
    return () => { live = false; };
  }, []);
  return photos;
}

export default function Photos() {
  const photos = usePhotos();
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(0);
  const shown = photos.slice(0, all ? photos.length : FIRST);

  return (
    <section className="sec moss" id="photos">
      <div className="wrap">
        <div className="tree-head">
          <h2 className="display"><span className="mark" data-mark="circle">Offline</span> commits.</h2>
          <p>Weekly sessions, monthly meetups and quarterly hackathons in Kigali.</p>
        </div>
        <div className="strip" role="group" aria-label="Photos from our sessions and meetups">
          {shown.map((p, i) => (
            <button key={p.key} className={i === open ? "on" : ""} aria-label={p.alt} onPointerOver={() => setOpen(i)} onFocus={() => setOpen(i)} onClick={() => setOpen(i)}>
              <img src={p.src} alt="" loading="lazy" style={{ objectPosition: `${p.x * 100}% ${p.y * 100}%` }} />
            </button>
          ))}
        </div>
        {photos.length > FIRST && (
          <div className="more-row">
            <button className="btn solid" aria-expanded={all} onClick={() => { setAll(!all); setOpen(0); }}>{all ? "Show fewer" : `View ${photos.length - FIRST} more photos`}</button>
          </div>
        )}
      </div>
    </section>
  );
}
