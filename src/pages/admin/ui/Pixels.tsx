// The OSK mark as a 3x3 grid, reused for empty states and the sign-in screen.
export default function Pixels({ size = 6, label }: { size?: number; label?: string }) {
  return (
    <span className="pixels" style={{ "--px": `${size}px` } as React.CSSProperties} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
    </span>
  );
}
