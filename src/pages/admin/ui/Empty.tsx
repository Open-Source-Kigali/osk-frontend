import Pixels from "./Pixels";

export default function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <Pixels size={10} />
      <b>{title}</b>
      <p>{text}</p>
    </div>
  );
}
