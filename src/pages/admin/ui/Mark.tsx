export default function Mark({ size = 6, label }: { size?: number; label?: string }) {
  return <img className="mark" src="/OSK-Favicon-logo.svg" width={size * 4} height={size * 4} alt={label ?? ""} aria-hidden={label ? undefined : true} />;
}
