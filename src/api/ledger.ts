import type { ApiProject, Commit, LedgerData, LedgerRepo, OpenIssue, Person, PullRequest, Stats, Voice } from "@/types";
import { FALLBACK_VOICES, GITHUB_ORG, REPO_PREVIEWS } from "@/constants/ledger";
import { apiGet } from "./client";

const GITHUB = "https://api.github.com";
const TIMEOUT_MS = 10_000;
const CACHE_KEY = "osk-ledger";
const CACHE_MS = 10 * 60_000;
// Automation and git identities that have no person behind them.
const NOT_PEOPLE = new Set(["dependabot[bot]", "github-actions[bot]", "invalid-email-address", "root"]);

interface GitHubCommit {
  sha: string;
  commit: { author: { name: string; date: string } | null; message: string };
  author: { login: string; type: string } | null;
}

interface GitHubIssue {
  number: number;
  title: string;
  html_url: string;
  state: string;
  updated_at: string;
  repository_url: string;
  labels: { name: string }[];
  user: { login: string } | null;
  pull_request?: { merged_at: string | null };
}

interface ApiReview {
  name: string;
  role: string;
  message: string;
}

async function github<T>(path: string): Promise<T> {
  const res = await fetch(`${GITHUB}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`GitHub request failed (${res.status})`);
  return res.json() as Promise<T>;
}

function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    groups.set(k, [...(groups.get(k) ?? []), item]);
  }
  return groups;
}

export function peopleFrom(commits: Commit[]): Person[] {
  return [...groupBy(commits.filter((c) => !NOT_PEOPLE.has(c.author)), (c) => c.author)]
    .map(([name, own]) => ({ name, hasProfile: own.some((c) => c.hasProfile), commits: own.length, last: own[0].date }))
    .sort((a, b) => b.commits - a.commits);
}

async function commitsOf(project: ApiProject): Promise<Commit[]> {
  const list = await github<GitHubCommit[]>(`/repos/${project.repoOwner}/${project.repoName}/commits?per_page=100`);
  return list.map((c) => ({
    sha: c.sha,
    repo: project.repoName,
    author: c.author?.login ?? c.commit.author?.name ?? "unknown",
    hasProfile: c.author?.type === "User",
    date: c.commit.author?.date ?? "",
    title: c.commit.message.split("\n")[0].slice(0, 90),
  }));
}

function repoFrom(project: ApiProject, commits: Commit[]): LedgerRepo {
  return {
    id: project.repoName,
    name: project.repoName,
    text: project.ghDescription || project.tagline || "",
    url: `https://github.com/${project.repoOwner}/${project.repoName}`,
    preview: project.imageUrl ?? REPO_PREVIEWS[project.repoName] ?? null,
    people: peopleFrom(commits),
    commits,
    at: commits[0]?.date ?? project.ghPushedAt,
  };
}

async function pullsOf(): Promise<PullRequest[]> {
  const { items } = await github<{ items: GitHubIssue[] }>(`/search/issues?q=org%3A${GITHUB_ORG}+type%3Apr&sort=updated&per_page=20`);
  return items
    .filter((pr) => (pr.pull_request?.merged_at || pr.state === "open") && !pr.user?.login.endsWith("[bot]"))
    .map((pr) => ({
      number: pr.number,
      url: pr.html_url,
      repo: pr.repository_url.split("/").pop() ?? "",
      author: pr.user?.login ?? "someone",
      merged: !!pr.pull_request?.merged_at,
      at: pr.pull_request?.merged_at ?? pr.updated_at,
    }));
}

async function issuesOf(): Promise<OpenIssue[]> {
  const { items } = await github<{ items: GitHubIssue[] }>(`/search/issues?q=org%3A${GITHUB_ORG}+type%3Aissue+state%3Aopen+no%3Aassignee&sort=updated&per_page=60`);
  return items.map((i) => ({
    number: i.number,
    title: i.title.replaceAll("`", ""),
    url: i.html_url,
    repo: i.repository_url.split("/").pop() ?? "",
    labels: i.labels.map((l) => l.name),
  }));
}

async function voicesOf(): Promise<Voice[]> {
  const reviews = await apiGet<ApiReview[]>("/reviews");
  return reviews.length ? reviews.map((r) => ({ quote: r.message, name: r.name, role: r.role })) : FALLBACK_VOICES;
}

const settle = async <T,>(promise: Promise<T>, fallback: T): Promise<T> => {
  try {
    return await promise;
  } catch {
    return fallback;
  }
};

async function load(): Promise<LedgerData> {
  const projects = await apiGet<ApiProject[]>("/projects");
  const [perRepo, pulls, issues, voices, stats] = await Promise.all([
    Promise.all(projects.map((p) => settle(commitsOf(p), []))),
    settle(pullsOf(), []),
    settle(issuesOf(), []),
    settle(voicesOf(), FALLBACK_VOICES),
    settle(apiGet<Stats>("/stats"), null),
  ]);
  const repos = projects.map((p, i) => repoFrom(p, perRepo[i])).sort((a, b) => b.at.localeCompare(a.at));
  const commits = perRepo.flat().sort((a, b) => b.date.localeCompare(a.date));
  return {
    repos,
    commits,
    pulls,
    issues,
    voices,
    stats: [
      { value: stats?.contributors ?? peopleFrom(commits).length, label: "contributors", icon: "users" },
      { value: stats?.pullRequests ?? projects.reduce((n, p) => n + p.ghPullRequests, 0), label: "pull requests", icon: "pr" },
      { value: stats?.projects ?? projects.length, label: "projects", icon: "repo" },
      { value: stats?.members ?? commits.length, label: stats ? "members" : "recent commits", icon: "pulse" },
    ],
  };
}

// GitHub allows 60 unauthenticated requests an hour per visitor, so one load is reused across visits in a session.
export async function fetchLedger(): Promise<LedgerData> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null") as { at: number; data: LedgerData } | null;
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;
  } catch {
    sessionStorage.removeItem(CACHE_KEY);
  }
  const data = await load();
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
  } catch {
    // Storage full or blocked: the next visit loads again.
  }
  return data;
}
