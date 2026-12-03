import open1 from "@/assets/images/open1.webp";
import open2 from "@/assets/images/open2.webp";
import open3 from "@/assets/images/open3.webp";
import open4 from "@/assets/images/open4.webp";
import open6 from "@/assets/images/open6.webp";
import open7 from "@/assets/images/open7.webp";
import open12 from "@/assets/images/open12.webp";
import open13 from "@/assets/images/open13.webp";
import docksight from "@/assets/ledger/previews/docksight.jpg";
import oskFrontend from "@/assets/ledger/previews/osk-frontend.jpg";
import oskBackend from "@/assets/ledger/previews/osk-backend.jpg";
import heathTech from "@/assets/ledger/previews/HeathTech.jpg";
import nestify from "@/assets/ledger/previews/nestify.jpg";

export const GITHUB_ORG = "Open-Source-Kigali";

export const LEDGER_NAV = [
  { label: "About", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Events", href: "/#events" },
  { label: "Photos", href: "/#photos" },
  { label: "Wall of fame", href: "/#hall" },
  { label: "Partners", href: "/#partners" },
  { label: "FAQ", href: "/#faq" },
];

export const JOIN_CHANNELS = [
  { id: "whatsapp", label: "WhatsApp", note: "Announcements and quick chat", href: "https://chat.whatsapp.com/GimdjJcYLyyG62zpgsI0zB" },
  { id: "discord", label: "Discord", note: "Help, pairing and project channels", href: "https://discord.com/invite/3dTFZSn6Tq" },
  { id: "x", label: "X", note: "Event news and shipped work", href: "https://x.com/OS_kigali" },
  { id: "github", label: "GitHub", note: "Pick an issue and open a PR", href: "https://github.com/Open-Source-Kigali" },
] as const;

export const LEDGER_COMMUNITY_LINKS = [
  ...JOIN_CHANNELS.map(({ label, href }) => ({ label: label === "X" ? "X (Twitter)" : label, href })),
  { label: "LinkedIn", href: "https://www.linkedin.com/company/open-source-kigali/" },
];

export const GOOD_FIRST_ISSUES = `https://github.com/search?q=${encodeURIComponent('org:Open-Source-Kigali is:issue is:open label:"good first issue"')}&type=issues`;

export const LEDGER_PARTNER_LINKS = [
  { label: "Become a partner", href: "/partnersform" },
  { label: "Donate", href: "/donate" },
];

export const PILLARS = [
  { tag: "01 / connect", title: "People first", text: "Weekly sessions, monthly meetups and quarterly hackathons in Kigali." },
  { tag: "02 / contribute", title: "Real work", text: "Live projects, human code review, merged pull requests." },
  { tag: "03 / grow", title: "Proof, not promises", text: "A public track record and mentors who vouch for you." },
];

// Keyed by repository name. Screenshots for the hover preview in the repos tree.
export const REPO_PREVIEWS: Record<string, string> = {
  docksight,
  "osk-frontend": oskFrontend,
  "osk-backend": oskBackend,
  HeathTech: heathTech,
  nestify,
};

// `focus` is the part of the photo to keep when it is cropped (x, y from 0 to 1).
export const PHOTOS = [
  { src: open12, alt: "Two members smiling behind a laptop", focus: [0.4, 0.4] },
  { src: open13, alt: "Members standing together for a group photo indoors", focus: [0.5, 0.42] },
  { src: open1, alt: "Members working on laptops in a full room", focus: [0.6, 0.42] },
  { src: open6, alt: "Two members working through a problem at one laptop", focus: [0.5, 0.28] },
  { src: open2, alt: "Members standing together for a group photo outdoors", focus: [0.5, 0.5] },
  { src: open7, alt: "Members gathered around a table of laptops", focus: [0.5, 0.42] },
  { src: open3, alt: "Members helping each other at a crowded table", focus: [0.5, 0.36] },
  { src: open4, alt: "A full room of members at their tables", focus: [0.5, 0.26] },
] as const;

// Shown until the reviews endpoint returns approved reviews.
export const QUESTIONS = [
  { question: "Do I need prior experience?", labels: ["getting started"], answer: 'No. Issues are labelled "good first issue", onboarding is structured, and a mentor walks you through your first contribution step by step.' },
  { question: "How is this different from YouTube or Udemy?", labels: ["learning"], answer: "Courses give you knowledge. OSK gives you experience: real projects, real users, code review, and a GitHub profile that shows what you can do." },
  { question: "I design or write. Is there a place for me?", labels: ["design", "docs"], answer: "Yes. Projects need UI/UX designers, technical writers and community moderators. Every role ships." },
  { question: "How much time does it take?", labels: ["time"], answer: "No minimum. A few hours a week is enough. Come to Wednesday sessions, monthly meetups or quarterly hackathons at your own pace." },
  { question: "What happens after I join?", labels: ["getting started"], answer: "You get added to Discord or WhatsApp, paired with an onboarding guide, and pointed to a beginner issue. The goal is your first contribution within two weeks." },
];

export const JOIN_ROLES = [
  { id: "interfaces", label: "build interfaces" },
  { id: "apis", label: "build APIs" },
  { id: "tools", label: "build tools" },
  { id: "docs", label: "write docs" },
  { id: "design", label: "design" },
  { id: "people", label: "meet people" },
] as const;

export const JOIN_PEOPLE = [
  { title: "Say hello in the chat", detail: "Discord or WhatsApp", href: "#community" },
  { title: "Come to a Wednesday session", detail: "weekly, evening", href: "/#events" },
  { title: "Meet everyone in Kigali", detail: "monthly meetup", href: "/#events" },
];

export const JOIN_STEPS = [
  { title: "Open an issue", text: "Pick one from the list that sounds doable." },
  { title: "Leave a comment", text: "Say you would like to take it." },
  { title: "Send a pull request", text: "Fork the repo, make the change, get it reviewed." },
];
