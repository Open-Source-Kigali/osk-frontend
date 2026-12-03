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

export type AdminSection = "overview" | "events" | "projects" | "reviews" | "applications" | "members" | "partners";

export type AdminEvent = ApiEvent;
export type AdminProject = ApiProject;
export type AdminMember = ApiMember;
export type AdminPartner = ApiPartner;
