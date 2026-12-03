import type { AdminSection, ApplicationStatus } from "@/types";

export const ADMIN_NAV: { id: AdminSection; label: string; hint: string }[] = [
  { id: "overview", label: "Overview", hint: "git status" },
  { id: "events", label: "Events", hint: "calendar" },
  { id: "projects", label: "Projects", hint: "repos" },
  { id: "reviews", label: "Voices", hint: "pull requests" },
  { id: "applications", label: "Partner inbox", hint: "board" },
  { id: "members", label: "Members", hint: "contributors" },
  { id: "partners", label: "Partners", hint: "sponsors" },
];

export const APPLICATION_COLUMNS: ApplicationStatus[] = ["Pending", "Contacted", "Approved", "Rejected"];

export const EVENT_MODES = ["in-person", "virtual", "hybrid"] as const;
export const EVENT_CATEGORIES = ["meetup", "workshop", "hackathon", "session", "talk"] as const;
export const PROJECT_STATUSES = ["active", "paused", "archived"] as const;

export const GREETINGS = ["Ship it", "Main is green", "No merge conflicts today", "Fresh coffee, fresh commits", "LGTM so far"];
