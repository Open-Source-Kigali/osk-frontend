import { useMemo, useState } from "react";
import type { Commit } from "@/types";
import { peopleFrom } from "@/api";
import { avatar, plural, profile } from "../ledger/dom";

const span = (n: number) => (n >= 100 ? 4 : n >= 20 ? 3 : n >= 5 ? 2 : 1);

interface Props {
  commits: Commit[];
}

interface Tip {
  text: string;
  x: number;
  y: number;
}

export default function Wall({ commits }: Props) {
  const people = useMemo(() => peopleFrom(commits), [commits]);
  const [tip, setTip] = useState<Tip | null>(null);

  return (
    <section className="sec night" id="hall">
      <div className="wrap">
        <div className="tree-head">
          <h2 className="display">Wall of <span className="mark" data-mark="swoop">fame.</span></h2>
          <p className="hall-note">{people.length ? `${people.length} people, counted from ${commits.length.toLocaleString("en")} recent commits.` : ""}</p>
        </div>
        <div className="wall" onPointerLeave={() => setTip(null)}>
          {people.map((p) => {
            const text = `${p.name} · ${plural(p.commits, "commit")}`;
            return (
              <a key={p.name} href={p.hasProfile ? profile(p.name) : undefined} target="_blank" rel="noopener" aria-label={`${p.name}, ${plural(p.commits, "commit")}`}
                style={{ "--s": span(p.commits) } as React.CSSProperties}
                onPointerMove={(e) => e.pointerType === "mouse" && setTip({ text, x: Math.min(e.clientX + 18, innerWidth - 230), y: Math.min(e.clientY + 18, innerHeight - 50) })}>
                {/* A 16px copy of the avatar is drawn as pixels; the sharp one fades in on hover. */}
                <span className="face" data-initial={p.name[0]}>
                  {p.hasProfile && <><img src={avatar(p.name, 16)} alt="" loading="lazy" /><img className="sharp" src={avatar(p.name, 200)} alt="" loading="lazy" /></>}
                </span>
              </a>
            );
          })}
        </div>
      </div>
      <div className={`hall-tip${tip ? " on" : ""}`} style={tip ? { transform: `translate(${tip.x}px, ${tip.y}px)` } : undefined}>{tip?.text}</div>
    </section>
  );
}
