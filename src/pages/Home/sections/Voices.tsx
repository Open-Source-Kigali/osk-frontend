import { useState } from "react";
import type { Voice } from "@/types";
import ShareVoice from "./ShareVoice";

interface Props {
  voices: Voice[];
}

export default function Voices({ voices }: Props) {
  const [index, setIndex] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const voice = voices[index % voices.length];
  const go = (dir: number) => {
    setSwapping(true);
    window.setTimeout(() => {
      setIndex((i) => (i + dir + voices.length) % voices.length);
      setSwapping(false);
    }, 300);
  };

  return (
    <section className="sec" id="voices">
      <div className="wrap"><div className="g12">
        <div className="meta mono"><h2>Voices</h2></div>
        <div className="body">
          {voice ? (
            <figure className={`voice${swapping ? " swap" : ""}`}>
              <q>{voice.quote}</q>
              <figcaption className="voice-foot">
                <div><b>{voice.name}</b><span className="mono muted">{voice.role}</span></div>
                <div className="voice-nav">
                  <span className="mono muted">{(index % voices.length) + 1} / {voices.length}</span>
                  <div className="pager">
                    <button onClick={() => go(-1)} aria-label="Previous">&larr;</button>
                    <button onClick={() => go(1)} aria-label="Next">&rarr;</button>
                  </div>
                </div>
              </figcaption>
            </figure>
          ) : (
            <p className="voice-empty">No stories yet. Be the first to tell people what building here is like.</p>
          )}
          <ShareVoice />
        </div>
      </div></div>
    </section>
  );
}
