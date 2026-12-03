import Mark from "./Mark";

export default function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <Mark size={10} />
      <b>{title}</b>
      <p>{text}</p>
    </div>
  );
}
