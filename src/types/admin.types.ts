import type { ApiEvent, ApiMember, ApiPartner, ApiProject } from "./api.types";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
}

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ApplicationStatus = "Pending" | "Contacted" | "Approved" | "Rejected";

export interface AdminReview {
  id: string;
  name: string;
  profileUrl: string;
  role: string;
  message: string;
  status: ReviewStatus;
  createdAt: string;
}

export interface PartnerApplication {
  id: string;
  organisationName: string;
  organisationLogoUrl: string;
  organisationType: string;
  website: string;
  organisationSize: string;
  country: string;
  description: string;
  partnershipTier: string;
  organisationOffer: string;
  projectIdea: string | null;
  fullName: string;
  jobTitle: string;
  workEmail: string;
  status: ApplicationStatus;
  createdAt: string;
}

export type AdminSection = "overview" | "events" | "projects" | "reviews" | "applications" | "members" | "partners" | "photos";

export type AdminEvent = ApiEvent;
export type AdminProject = ApiProject;
export type AdminMember = ApiMember;
export type AdminPartner = ApiPartner;

export interface TrafficDay {
  date: string;
  visits: number;
  visitors: number;
}

export interface AdminInsights {
  traffic: {
    today: number;
    last7: number;
    last30: number;
    previous30: number;
    visitorDays30: number;
    mobileShare: number;
    daily: TrafficDay[];
    topPages: { path: string; visits: number }[];
    topReferrers: { host: string; visits: number }[];
  };
  community: {
    members: number;
    newMembers30: number;
    previousNewMembers30: number;
    byLevel: Partial<Record<"beginner" | "intermediate" | "advanced", number>>;
  };
  inbox: {
    pendingReviews: number;
    pendingApplications: number;
    applicationsByStatus: Partial<Record<ApplicationStatus, number>>;
    oldestPendingApplicationDays: number | null;
  };
  events: {
    upcoming: { id: string; title: string; date: string; registered: number; capacity: number | null }[];
    daysSinceLastEvent: number | null;
  };
  projects: {
    total: number;
    stars: number;
    openIssues: number;
    pullRequests: number;
    stale: { repoName: string; pushedAt: string | null }[];
    lastSyncedAt: string | null;
  };
  generatedAt: string;
}

export interface ApiPhoto {
  id: string;
  imageUrl: string;
  alt: string;
  focusX: number;
  focusY: number;
  position: number;
}
