import { useEffect, useState } from "react";
import type { LedgerData } from "@/types";
import { fetchLedger } from "@/api";

type LedgerState = { status: "loading" } | { status: "ready"; data: LedgerData } | { status: "error"; message: string };

export function useLedger(): LedgerState {
  const [state, setState] = useState<LedgerState>({ status: "loading" });
  useEffect(() => {
    let cancelled = false;
    fetchLedger()
      .then((data) => { if (!cancelled) setState({ status: "ready", data }); })
      .catch((err: Error) => { if (!cancelled) setState({ status: "error", message: err.message }); });
    return () => { cancelled = true; };
  }, []);
  return state;
}
