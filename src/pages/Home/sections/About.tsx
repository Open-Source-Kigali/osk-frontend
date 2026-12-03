import { useEffect, useRef } from "react";
import { PILLARS } from "@/constants/ledger";
import { mountInk } from "../ledger/effects";

const INK = "Open Source Kigali is a community of developers, designers and writers helping Rwandans contribute to open source, locally and globally. We turn the next billion users into the next billion creators.";

export default function About() {
  const ink = useRef<HTMLParagraphElement>(null);
  useEffect(() => (ink.current ? mountInk(ink.current) : undefined), []);

  return (
    <section className="sec moss" id="about">
      <div className="wrap"><div className="g12">
        <div className="meta mono"><h2>About</h2></div>
        <div className="body">
          <p className="ink" ref={ink} aria-label={INK}>
            {INK.split(" ").map((word, i) => <span key={i} aria-hidden="true">{word} </span>)}
          </p>
          <div className="pillars" data-reveal>
            {PILLARS.map((p) => (
              <div className="pillar" key={p.tag}><span className="mono muted">{p.tag}</span><b>{p.title}</b><p>{p.text}</p></div>
            ))}
          </div>
        </div>
      </div></div>
    </section>
  );
}
