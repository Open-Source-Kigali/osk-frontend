/** Change against the previous period, spelled out so it never relies on colour. */
export default function Delta({ now, before, unit = "vs previous 30 days" }: { now: number; before: number; unit?: string }) {
  if (before === 0) return <small className="delta">{now ? "New this period" : "No data yet"}</small>;
  const change = Math.round(((now - before) / before) * 100);
  const dir = change > 0 ? "up" : change < 0 ? "down" : "flat";
  return <small className={`delta ${dir}`}>{change > 0 ? "▲" : change < 0 ? "▼" : "■"} {Math.abs(change)}% {unit}</small>;
}
