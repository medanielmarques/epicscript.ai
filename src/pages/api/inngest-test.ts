import { inngest } from "@/server/inngest/client"
import { NextApiRequest, NextApiResponse } from "next"

export default async function handler(
  _req: NextApiRequest,
  res: NextApiResponse,
) {
  await inngest.send({
    name: "script-pipeline/research",
    data: { scriptId: "123" },
  })

  res.status(200).json({ message: "Event sent" })
}
