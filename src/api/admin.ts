import type { AdminInsights, AdminEvent, AdminMember, AdminPartner, AdminProject, AdminReview, AdminUser, ApiPhoto, ApplicationStatus, PartnerApplication, ReviewStatus } from "@/types";
import { safetyFetchApi } from "@/lib/api";
import { BASE_URL } from "./client";

const TIMEOUT_MS = 15_000;
let csrf: string | null = null;

// The session lives in an httpOnly cookie set by the API, so every call sends credentials.
function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  return safetyFetchApi<T>(`${BASE_URL}${path}`, { credentials: "include", signal: AbortSignal.timeout(TIMEOUT_MS), ...init });
}

async function csrfToken(): Promise<string> {
  csrf ??= (await call<{ csrfToken: string }>("/auth/csrf")).csrfToken;
  return csrf;
}

async function write<T>(method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: FormData | object): Promise<T> {
  const headers: Record<string, string> = { "X-CSRF-Token": await csrfToken() };
  if (body && !(body instanceof FormData)) headers["Content-Type"] = "application/json";
  return call<T>(path, { method, headers, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined });
}

export const admin = {
  async login(email: string, password: string): Promise<AdminUser> {
    csrf = null;
    const data = await call<{ user: AdminUser }>("/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    return data.user;
  },
  async me(): Promise<AdminUser> {
    return (await call<{ user: AdminUser }>("/auth/me")).user;
  },
  async logout(): Promise<void> {
    await write("POST", "/auth/logout");
    csrf = null;
  },

  insights: () => call<AdminInsights>("/admin/insights"),

  events: () => call<AdminEvent[]>("/events"),
  saveEvent: (form: FormData, id?: string) => (id ? write<AdminEvent>("PUT", `/events/${id}`, form) : write<AdminEvent>("POST", "/events", form)),
  deleteEvent: (id: string) => write<null>("DELETE", `/events/${id}`),

  projects: () => call<AdminProject[]>("/projects"),
  saveProject: (form: FormData, id?: string) => (id ? write<AdminProject>("PUT", `/projects/${id}`, form) : write<AdminProject>("POST", "/projects", form)),
  deleteProject: (id: string) => write<null>("DELETE", `/projects/${id}`),
  refreshProjects: () => write<unknown>("POST", "/projects/refresh"),
  refreshContributors: () => write<unknown>("POST", "/contributors/refresh"),

  reviews: (status: ReviewStatus) => call<AdminReview[]>(`/admin/reviews?status=${status}`),
  moderateReview: (id: string, status: Exclude<ReviewStatus, "PENDING">) => write<AdminReview>("PATCH", `/admin/reviews/${id}/status`, { status }),

  applications: () => call<PartnerApplication[]>("/partner-applications"),
  moveApplication: (id: string, status: ApplicationStatus) => write<PartnerApplication>("PATCH", `/partner-applications/${id}/status`, { status }),
  deleteApplication: (id: string) => write<null>("DELETE", `/partner-applications/${id}`),

  members: () => call<AdminMember[]>("/members"),
  deleteMember: (id: string) => write<null>("DELETE", `/members/${id}`),

  partners: () => call<AdminPartner[]>("/partners"),
  photos: () => call<ApiPhoto[]>("/photos"),
  addPhoto: (form: FormData) => write<ApiPhoto>("POST", "/photos", form),
  updatePhoto: (id: string, body: Partial<Pick<ApiPhoto, "alt" | "focusX" | "focusY">>) => write<ApiPhoto>("PATCH", `/photos/${id}`, body),
  reorderPhotos: (ids: string[]) => write<ApiPhoto[]>("PUT", "/photos/order", { ids }),
  deletePhoto: (id: string) => write<null>("DELETE", `/photos/${id}`),
  deletePartner: (id: string) => write<null>("DELETE", `/partners/${id}`),
};
