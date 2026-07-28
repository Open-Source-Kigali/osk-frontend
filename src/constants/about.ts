import nickImg from "@/assets/team/Nick.jpg";
import didasImg from "@/assets/team/Didas.jpg";
import debbieImg from "@/assets/team/debbie.jpg";
import innocenciaImg from "@/assets/team/innocencia.jpg";
import jeanImg from "@/assets/team/Jean Pual.jpg";
import kingImg from "@/assets/team/Kinf.jpg";
import zaraImg from "@/assets/team/Zara.jpg";
import felixImg from "@/assets/team/Felix.jpg";
import nandineImg from '@/assets/team/Nandin.jpg'
import type { StatDisplay } from "@/types";

export const ABOUT_STATS: StatDisplay[] = [
  { key: "contributors", label: "Active Contributors" },
  { key: "projects",     label: "Projects Shipped" },
  { key: "pullRequests", label: "Pull Requests Merged" },
];

export const STORY_POINTS = [
  {
    number: "01",
    title: "6 years of intense research",
    body: "Rwanda has real talent. The gap was never skill — it was access to mentors, meaningful projects, and a community that made contribution feel possible.",
  },
  {
    number: "02",
    title: "Local impact, global standards",
    body: "We build real tools for real problems. Every project we ship is held to the same bar as anything you'd find on GitHub's trending page.",
  },
  {
    number: "03",
    title: "Open collaboration",
    body: "No gatekeeping. No closed rooms. Weekly sessions, code reviews, and PRs reviewed by people who actually know what they're doing.",
  },
];

export const VALUES = [
  {
    number: "01",
    title: "Contribution over Consumption",
    body: "We don't just watch tutorials and call it learning. We ship. We open PRs. We leave codebases better than we found them.",
  },
  {
    number: "02",
    title: "Local Impact First",
    body: "Rwanda has real problems. We build real tools. The best way to prove that African developers can compete globally is to first solve for the people around us.",
  },
  {
    number: "03",
    title: "Open Collaboration",
    body: "No gatekeeping. No closed rooms. If you've built something good, we want to see it. If you're struggling, we want to help.",
  },
  {
    number: "04",
    title: "Consistency over Hype",
    body: "We show up every week, not just when it's exciting. The Wednesday sessions, the code reviews, the slow PRs — that's where the real growth happens.",
  },
  {
    number: "05",
    title: "Learning by Doing",
    body: "You will not learn to swim by reading about water. Pick up an issue. Break something. Fix it. That's the curriculum.",
  },
];

export const ABOUT_TEAM = [
  {
    name: "Didas Mbarushimana Daniel",
    role: "Community Lead",
    initials: "DD",
    bg: "bg-blue-500",
    avatar: didasImg,
    featured: true,
    objectPosition: "top",
    links: {
      linkedin: null,
      github: null,
      twitter: null,
      instagram: null,
      facebook: null,
      figma: null,
    },
  },
  {
    name: "Fevlo Deborah",
    role: "Tech Team",
    initials: "CM",
    bg: "bg-amber-500",
    avatar: debbieImg,
    featured: false,
    objectPosition: "50% 30%",
    links: {
      linkedin: "https://www.linkedin.com/in/debora-fevlo-a2a755194/",
      github: "https://github.com/Debfevlo",
      twitter: null,
      instagram: null,
      facebook: null,
      figma: "https://www.behance.net/deborahfevlo-ds",
    },
  },
  {
    name: "Innocencia Ndembera",
    role: "Tech Team",
    initials: "PL",
    bg: "bg-cyan-500",
    avatar: innocenciaImg,
    featured: false,
    objectPosition: "50% 30%",
    links: {
      linkedin: "https://www.linkedin.com/in/innocenciandembera",
      github: null,
      twitter: "https://x.com/queen_shecoder",
      instagram: null,
      facebook: null,
      figma: null,
    },
  },
  {
    name: "Jean Paul Elisa",
    role: "Event Planning Team",
    initials: "PL",
    bg: "bg-cyan-500",
    avatar: jeanImg,
    featured: false,
    objectPosition: "50% 40%",
    links: {
      linkedin:
      "https://www.linkedin.com/in/jean-paul-elisa?utm_source=share_via&utm_content=profile&utm_medium=member_android",
      github: null,
      twitter: null,
      instagram: null,
      facebook: null,
      figma: null,
    },
  },
  {
    name: "King-son Ariweriokuma",
    role: "Event Team Lead",
    initials: "PL",
    bg: "bg-cyan-500",
    avatar: kingImg,
    featured: false,
    objectPosition: "top",
    links: {
      linkedin: "https://www.linkedin.com/in/ariweriokuma-king-son",
      github: null,
      twitter: null,
      instagram: null,
      facebook: null,
      figma: null,
    },
  },
  {
    name: "Lokosang Felix",
    role: "Content Team",
    initials: "TL",
    bg: "bg-violet-500",
    avatar: felixImg,
    featured: false,
    objectPosition: "50% 30%",
    links: {
      linkedin: "https://www.linkedin.com/in/lokosang-felix-b7055128b/",
      github: "https://github.com/Lokosang-wani",
      twitter: "https://x.com/lokosangwani22",
      instagram: null,
      facebook: null,
      figma: "https://www.figma.com/@lokosang22",
    },
  },
  {
    name: "Nadine Fiona BYUKUSENGE",
    role: "Tech Team",
    initials: "NF",
    bg: "bg-cyan-500",
    avatar: nandineImg,
    featured: false,
    objectPosition: "50% 40%",
    links: {
      linkedin: "https://www.linkedin.com/in/nadine-fiona-byukusenge/",
      github: "https://github.com/Nadinefiona",
      twitter: null,
      instagram: null,
      facebook: null,
      figma: null,
    },
  },
  {
    name: "Nancy Teta Kwizera",
    role: "Operations Lead",
    initials: "OL",
    bg: "bg-emerald-500",
    avatar: zaraImg,
    featured: false,
    objectPosition: "50% 20%",
    links: {
      linkedin: null,
      github: "https://github.com/nancyzera",
      twitter: null,
      instagram: null,
      facebook: null,
      figma: null,
    },
  },
  {
    name: "Nick-Lemy Kayiranga",
    role: "Tech Team",
    initials: "CL",
    bg: "bg-rose-500",
    avatar: nickImg,
    featured: false,
    objectPosition: "50% 40%",
    links: {
      linkedin: "https://www.linkedin.com/in/nick-lemy",
      github: "https://github.com/nick-lemy",
      twitter: null,
      instagram: null,
      facebook: null,
      figma: null,
    },
  },
];
