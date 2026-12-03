import { useEffect, useState } from "react";
import { apiGet } from "@/api";
import type { ApiPartner } from "@/types";

/** Partners added in the CMS. The curated list in constants still renders if this fails. */
export function usePartners() {
  const [partners, setPartners] = useState<ApiPartner[]>([]);
  useEffect(() => {
    apiGet<ApiPartner[]>("/partners").then(setPartners).catch(() => setPartners([]));
  }, []);
  return partners;
}
