import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "redis";

// Public, read-only view of the stats written nightly by /api/sync-github.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const url = process.env.KV_REDIS_URL;
  if (!url) {
    return res.status(503).json({ error: "Stats store not configured." });
  }

  const client = createClient({ url });
  client.on("error", (err) => console.error("Redis Client Error", err));

  try {
    await client.connect();
    const data = await client.get("github_stats");
    if (!data) {
      return res.status(404).json({ error: "Stats not synced yet." });
    }
    // Data changes once a day; let the CDN cache it.
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.setHeader("Content-Type", "application/json");
    return res.status(200).send(data);
  } catch (error) {
    console.error("[github-stats] Error:", error);
    return res.status(500).json({ error: "Could not load stats." });
  } finally {
    if (client.isOpen) await client.disconnect();
  }
}
