import { cleanupRateLimits } from "@/server/api/use-cases/rate-limit/cleanup-rate-limits"
import { NextApiRequest, NextApiResponse } from "next"

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // Optional: Add authorization check using a secret header
  const authHeader = req.headers.authorization
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" })
  }

  try {
    await cleanupRateLimits()
    res.status(200).json({ success: true })
  } catch (error) {
    console.error("Failed to cleanup rate limits:", error)
    res.status(500).json({ error: "Failed to cleanup rate limits" })
  }
}
