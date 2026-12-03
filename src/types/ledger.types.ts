export interface Commit {
  sha: string;
  repo: string;
  author: string;
  hasProfile: boolean;
  date: string;
  title: string;
}

export interface Person {
  name: string;
  hasProfile: boolean;
  commits: number;
  last: string;
}

export interface LedgerRepo {
  id: string;
  name: string;
  text: string;
  url: string;
  preview: string | null;
  people: Person[];
  commits: Commit[];
  at: string;
}

export interface PullRequest {
  number: number;
  url: string;
  repo: string;
  author: string;
  merged: boolean;
  at: string;
}

export interface OpenIssue {
  number: number;
  title: string;
  url: string;
  repo: string;
  labels: string[];
}

export interface Voice {
  quote: string;
  name: string;
  role: string;
}

export interface LedgerStat {
  value: number;
  label: string;
  icon: "users" | "pr" | "repo" | "pulse";
}

export interface CommitDay {
  n: number;
  date: Date;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface LedgerData {
  repos: LedgerRepo[];
  commits: Commit[];
  pulls: PullRequest[];
  issues: OpenIssue[];
  stats: LedgerStat[];
  voices: Voice[];
}
