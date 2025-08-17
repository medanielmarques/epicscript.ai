import { inngest } from "@/server/inngest/client"
import { NextApiRequest, NextApiResponse } from "next"

export default async function handler(
  _req: NextApiRequest,
  res: NextApiResponse,
) {
  await inngest.send({
    name: "script-pipeline/research",
    data: { userId: "340ed5af-20a5-49b7-b588-c95f8a4afad7" },
  })

  res.status(200).json({ message: "Event sent" })
}
