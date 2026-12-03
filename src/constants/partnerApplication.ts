export const ORGANISATION_TYPES = ["University / School", "Tech Company", "Government Body", "NGO / Community Hub", "Other"] as const;

export const ORGANISATION_SIZES = ["1–10 people", "11–50 people", "51–200 people", "201–500 people", "500+ people"] as const;

export const PARTNERSHIP_TIERS = [
  { value: "Gold Partner", note: "Deepest collaboration and the most visibility." },
  { value: "Silver Partner", note: "Recurring sessions and shared deliverables." },
  { value: "Community Partner", note: "A specific project or event, no long-term commitment." },
  { value: "Not Sure Yet", note: "We will suggest a tier from what you can offer." },
] as const;

export const COUNTRIES = [
  "Rwanda", "Kenya", "Uganda", "Tanzania", "Burundi", "DR Congo", "Ethiopia", "Nigeria", "Ghana",
  "South Africa", "Senegal", "Côte d'Ivoire", "Cameroon", "Egypt", "Morocco", "Other",
] as const;
