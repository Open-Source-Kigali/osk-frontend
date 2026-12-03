import { Link } from "react-router";
import { PARTNERS } from "@/constants/partners";
import { usePartners } from "@/hooks";

interface Backer {
  name: string;
  url: string;
  logo?: string | undefined;
  initials: string;
  note: string;
  since?: string | undefined;
}

const key = (name: string) => name.trim().toLowerCase();

export default function Upstream() {
  const fromCms = usePartners();
  const curated: Backer[] = PARTNERS.map((p) => ({ name: p.name, url: p.website, logo: p.logo, initials: p.initials, note: p.collab, since: p.since }));
  const known = new Set(curated.map((b) => key(b.name)));
  const extra: Backer[] = fromCms
    .filter((p) => !known.has(key(p.name)))
    .map((p) => ({ name: p.name, url: p.websiteUrl, logo: p.logoUrl, initials: p.name.slice(0, 2).toUpperCase(), note: p.description }));
  const backers = [...curated, ...extra];

  return (
    <section className="sec" id="partners">
      <div className="wrap"><div className="g12">
        <div className="meta mono"><h2>Partners</h2><span className="muted">{backers.length} organisations</span></div>
        <div className="body">
          <h2 className="display">Our <span className="mark" data-mark="circle">upstream.</span></h2>
          <p className="lede-note">The organisations behind the venues, the mentoring and the CI minutes. Every merge here has them in its history.</p>
          <ul className="upstream">
            {backers.map((b) => (
              <li key={b.name}>
                <a href={b.url} target="_blank" rel="noopener">
                  <span className="logo-tile">{b.logo ? <img src={b.logo} alt="" loading="lazy" /> : <b>{b.initials}</b>}</span>
                  <span className="backer-name">{b.name} <span aria-hidden="true">↗</span></span>
                  <span className="backer-note">{b.note}</span>
                  {b.since && <span className="backer-since mono">since {b.since}</span>}
                </a>
              </li>
            ))}
            <li className="open-slot">
              <Link to="/partnersform">
                <span className="logo-tile"><b>+</b></span>
                <span className="backer-name">Your logo here</span>
                <span className="backer-note">Fund a hackathon, host a meetup or mentor a sprint. Open a partnership request and we will reply within a week.</span>
                <span className="backer-since mono">Become a partner →</span>
              </Link>
            </li>
          </ul>
        </div>
      </div></div>
    </section>
  );
}
