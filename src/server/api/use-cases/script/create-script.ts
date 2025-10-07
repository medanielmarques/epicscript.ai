import { db } from "@/server/db"
import { scripts } from "@/server/db/schema"
import { encrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"
import { InferInsertModel } from "drizzle-orm"

export type Script = InferInsertModel<typeof scripts>

export type CreateScriptInput = Pick<Script, "userId" | "title" | "content">

export async function createScript({ userId, title }: CreateScriptInput) {
  const script = await db.transaction(async (tx) => {
    const encryptedTitle = encrypt(title ?? "")

    const [script] = await db
      .insert(scripts)
      .values({
        userId,
        title: encryptedTitle,
      })
      .returning({ id: scripts.id })
      .catch((error) => {
        console.error("Error creating script:", error)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create script",
        })
      })

    return script
  })

  return { success: true, id: script?.id }
}
