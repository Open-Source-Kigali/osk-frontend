import type { ReactNode } from "react";

type State<T> = { status: "loading" } | { status: "ready"; items: T[] } | { status: "error"; message: string };

interface Props<T> {
  state: State<T>;
  onRetry: () => void;
  children: (items: T[]) => ReactNode;
}

export default function ListState<T>({ state, onRetry, children }: Props<T>) {
  if (state.status === "loading") return <div className="skeleton" aria-busy="true">{Array.from({ length: 4 }, (_, i) => <i key={i} />)}</div>;
  if (state.status === "error") return <div className="empty"><b>Fetch failed</b><p>{state.message}</p><button className="ghost" onClick={onRetry}>Retry</button></div>;
  return <>{children(state.items)}</>;
}
