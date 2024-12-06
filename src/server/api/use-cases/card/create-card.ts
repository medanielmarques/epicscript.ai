import { db } from "@/server/db"
import { researchCards } from "@/server/db/schema"
import { sql } from "drizzle-orm"

export async function createCard(
  scriptId: string,
  content: Record<string, any>,
) {
  // Check if a card with same name and type exists using raw SQL
  const existingCard = await db.execute(
    sql`SELECT * FROM ${researchCards} 
        WHERE script_id = ${scriptId} 
        AND content->>'name' = ${content.name} 
        AND content->>'type' = ${content.type} 
        LIMIT 1`,
  )

  // If card already exists, return early
  if (existingCard.rows.length > 0) {
    return { success: true, duplicate: true }
  }

  // Otherwise, create new card
  await db
    .insert(researchCards)
    .values({
      scriptId,
      content,
    })
    .catch((error) => {
      console.error("Error creating card:", error)
      throw new Error("Failed to create card")
    })

  return { success: true, duplicate: false }
}
