import { env } from "@/env"
import { db } from "@/server/db"
import { folders } from "@/server/db/schema"
import { supabaseAdmin } from "@/utils/supabase-admin"
import { and, eq } from "drizzle-orm"
import { NextApiRequest, NextApiResponse } from "next"

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  console.log("create-root-folder", req.body)

  await fetch(env.DISCORD_WEBHOOK_URL_WAITLIST, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content: req.body }),
  })

  const { userId } = req.body.record

  if (!userId) {
    return res.status(400).json({ message: "User ID is required" })
  }

  const user = await supabaseAdmin.auth.admin.getUserById(userId)

  if (user.error) {
    return res.status(400).json({ message: "User not found" })
  }

  try {
    let rootFolder: typeof folders.$inferSelect | undefined = undefined

    rootFolder = await db.query.folders.findFirst({
      where: and(eq(folders.userId, userId), eq(folders.isRoot, true)),
    })

    if (!rootFolder) {
      const result = await db
        .insert(folders)
        .values({
          userId,
          name: "Home",
          isRoot: true,
        })
        .returning()

      rootFolder = result[0]
    }

    const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      user_metadata: {
        root_folder_id: rootFolder?.id,
      },
    })

    if (error) {
      console.error("Error updating user metadata:", error)
      throw error
    }

    return res.status(200).json({ message: "Root folder created" })
  } catch (error) {
    console.error("Error getting root folder:", error)
    throw error
  }
}
