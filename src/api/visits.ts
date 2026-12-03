import { BASE_URL } from "./client";

// Analytics must never break or slow the page, so failures are dropped on purpose.
export function recordVisit(path: string) {
  fetch(`${BASE_URL}/visits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, referrer: document.referrer || null }),
    keepalive: true,
  }).catch(() => undefined);
}
