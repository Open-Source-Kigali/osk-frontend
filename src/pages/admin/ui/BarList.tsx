export default function BarList({ rows, empty }: { rows: { label: string; value: number }[]; empty: string }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (rows.length === 0) return <p className="muted small">{empty}</p>;
  return (
    <ul className="barlist">
      {rows.map((r) => (
        <li key={r.label}>
          <i style={{ width: `${(r.value / max) * 100}%` }} />
          <span className="mono">{r.label}</span>
          <b>{r.value.toLocaleString()}</b>
        </li>
      ))}
    </ul>
  );
}
