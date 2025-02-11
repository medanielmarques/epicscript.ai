import { db } from "@/server/db"
import { scriptFolders, scripts } from "@/server/db/schema"
import { CreateScriptInput } from "@/types/script"
import { encrypt } from "@/utils/encryption"
import { TRPCError } from "@trpc/server"

type CreateScriptInputWithFolderId = CreateScriptInput & {
  folderId: string
}

export async function createScript({
  userId,
  title,
  folderId,
}: CreateScriptInputWithFolderId) {
  const encryptedTitle = encrypt(title ?? "")

  const script = await db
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

  await db.insert(scriptFolders).values({
    scriptId: script[0]?.id,
    folderId: folderId === "home" ? null : folderId,
    userId,
  })

  return { success: true, id: script[0]?.id }
}
