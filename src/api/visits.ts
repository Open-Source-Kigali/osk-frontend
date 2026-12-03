import { BASE_URL } from "./client";

let last = { path: "", at: 0 };

// Analytics must never break or slow the page, so failures are dropped on purpose.
export function recordVisit(path: string) {
  const now = Date.now();
  // StrictMode runs effects twice in development; one page view should count once.
  if (path === last.path && now - last.at < 1000) return;
  last = { path, at: now };
  fetch(`${BASE_URL}/visits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, referrer: document.referrer || null }),
    keepalive: true,
  }).catch(() => undefined);
}
