import { useCallback, useEffect, useState } from "react";

type ListState<T> = { status: "loading" } | { status: "ready"; items: T[] } | { status: "error"; message: string };

/** Loads a list from the API and reloads it on demand. */
export function useList<T>(load: () => Promise<T[]>) {
  const [state, setState] = useState<ListState<T>>({ status: "loading" });
  const reload = useCallback(() => {
    load()
      .then((items) => setState({ status: "ready", items }))
      .catch((err: Error) => setState({ status: "error", message: err.message }));
  }, [load]);
  useEffect(reload, [reload]);
  return { state, reload };
}
