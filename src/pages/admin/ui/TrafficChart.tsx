import { useState } from "react";
import type { TrafficDay } from "@/types";

const W = 720;
const H = 200;
const PAD = { top: 12, right: 8, bottom: 26, left: 36 };
const GAP = 2;

const short = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function niceMax(value: number) {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

/** Daily visits as bars. Unique visitors live in the tooltip so the chart keeps one series and one green. */
export default function TrafficChart({ days }: { days: TrafficDay[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((d) => d.visits), 0));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const slot = plotW / days.length;
  const barW = Math.max(slot - GAP, 1);
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const ticks = [0, max / 2, max];
  const active = hover === null ? null : days[hover];

  return (
    <div className="chart" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Daily visits over the last ${days.length} days`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="grid" />
            <text x={PAD.left - 8} y={y(t) + 4} className="tick" textAnchor="end">{t}</text>
          </g>
        ))}
        {days.map((d, i) => {
          const h = Math.max(plotH - (y(d.visits) - PAD.top), d.visits ? 2 : 0);
          const x = PAD.left + i * slot;
          const r = Math.min(4, barW / 2, h);
          return (
            <g key={d.date}>
              {h > 0 && <path className={`bar${hover === i ? " on" : ""}`} d={`M${x},${PAD.top + plotH} v${-(h - r)} q0,${-r} ${r},${-r} h${barW - 2 * r} q${r},0 ${r},${r} v${h - r} z`} />}
              <rect x={x} y={PAD.top} width={slot} height={plotH} fill="transparent" onMouseEnter={() => setHover(i)} />
            </g>
          );
        })}
        {[0, Math.floor(days.length / 2), days.length - 1].map((i) => {
          const d = days[i];
          return d ? <text key={i} x={PAD.left + i * slot + barW / 2} y={H - 6} className="tick" textAnchor={i === 0 ? "start" : i === days.length - 1 ? "end" : "middle"}>{short(d.date)}</text> : null;
        })}
      </svg>
      {active && hover !== null && (
        <div className="chart-tip" style={{ left: `${((PAD.left + hover * slot + barW / 2) / W) * 100}%` }}>
          <b>{short(active.date)}</b>
          <span>{active.visits} visits</span>
          <span>{active.visitors} unique visitors</span>
        </div>
      )}
      <table className="sr-only">
        <caption>Daily visits</caption>
        <thead><tr><th>Date</th><th>Visits</th><th>Unique visitors</th></tr></thead>
        <tbody>{days.map((d) => <tr key={d.date}><td>{d.date}</td><td>{d.visits}</td><td>{d.visitors}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
