import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "redis";

const getRedisClient = async () => {
  const url = process.env.KV_REDIS_URL || "";
  if (!url) return null;
  const client = createClient({ url });
  client.on('error', (err) => console.error('Redis Client Error', err));
  await client.connect();
  return client;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Optional security: Verify a secret token to prevent unauthorized triggers
  const authHeader = req.headers.authorization;
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const githubUsername = "arvinder004";
  const githubToken = process.env.GITHUB_PAT; // Optional, but helps with rate limits

  try {
    const headers: HeadersInit = {
      Accept: "application/vnd.github.v3+json",
    };
    if (githubToken) {
      headers.Authorization = `token ${githubToken}`;
    }

    // Fetch user profile
    const profileRes = await fetch(`https://api.github.com/users/${githubUsername}`, { headers });
    if (!profileRes.ok) throw new Error("Failed to fetch Github profile");
    const profile = await profileRes.json();

    // Fetch repositories
    const reposRes = await fetch(`https://api.github.com/users/${githubUsername}/repos?per_page=100&sort=updated`, { headers });
    if (!reposRes.ok) throw new Error("Failed to fetch Github repos");
    const repos = await reposRes.json();

    const publicReposCount = profile.public_repos;
    const totalStars = repos.reduce((acc: number, repo: Record<string, unknown>) => acc + (repo.stargazers_count as number), 0);
    const topRepos = repos
      .filter((r: Record<string, unknown>) => !r.fork)
      .sort((a: Record<string, unknown>, b: Record<string, unknown>) => (b.stargazers_count as number) - (a.stargazers_count as number))
      .slice(0, 5)
      .map((r: Record<string, unknown>) => ({
        name: r.name,
        stars: r.stargazers_count,
        description: r.description,
        language: r.language,
        url: r.html_url,
      }));

    // Language breakdown across own (non-fork) repos, by repo count
    const languageCounts: Record<string, number> = {};
    for (const r of repos as Array<Record<string, unknown>>) {
      if (r.fork || !r.language) continue;
      const lang = r.language as string;
      languageCounts[lang] = (languageCounts[lang] ?? 0) + 1;
    }
    const languages = Object.entries(languageCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));

    // Contribution calendar (GraphQL requires a token; skipped without one)
    let contributions: { total: number; weeks: Array<Array<{ date: string; count: number; level: number }>> } | null = null;
    if (githubToken) {
      try {
        contributions = await fetchContributions(githubUsername, githubToken);
      } catch (e) {
        console.warn("[github-sync] Could not fetch contributions:", e);
      }
    }

    const stats = {
      username: githubUsername,
      publicRepos: publicReposCount,
      followers: profile.followers,
      totalStars,
      topRepos,
      languages,
      contributions,
      lastUpdated: new Date().toISOString(),
    };

    // Store in Redis
    let redisClient = null;
    try {
      redisClient = await getRedisClient();
      if (redisClient) {
        await redisClient.set("github_stats", JSON.stringify(stats));
      } else {
        console.warn("No KV_REDIS_URL found, skipping Redis write.");
      }
    } finally {
      if (redisClient) await redisClient.disconnect();
    }

    console.log("[github-sync] Successfully updated Github stats in Redis.");
    return res.status(200).json({ success: true, stats });
  } catch (error) {
    console.error("[github-sync] Error fetching Github stats:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}


const LEVELS: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function fetchContributions(username: string, token: string) {
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
    }
  }`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: username } }),
  });
  if (!res.ok) throw new Error(`GraphQL ${res.status}`);
  const json = await res.json();
  const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error("No contribution calendar in response");
  return {
    total: calendar.totalContributions as number,
    weeks: (calendar.weeks as Array<{ contributionDays: Array<Record<string, unknown>> }>).map((w) =>
      w.contributionDays.map((d) => ({
        date: d.date as string,
        count: d.contributionCount as number,
        level: LEVELS[d.contributionLevel as string] ?? 0,
      }))
    ),
  };
}
