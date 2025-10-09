import { db } from "@/server/db"
import { scripts, users } from "@/server/db/schema"
import { usersData } from "@/server/db/seeds/seed-users"
import { encrypt } from "@/utils/encryption"
import { nanoid } from "nanoid"

function scriptsData() {
  return Array.from({ length: 1000 }, (_, index) => ({
    id: nanoid(12),
    title: encrypt(`Script ${index + 1}`),
    updatedAt: new Date(
      Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
    ),
  }))
}

function scriptsDataForUser(userId: string) {
  return scriptsData().map((script) => ({
    ...script,
    userId,
  }))
}

export const seedScripts = async () => {
  await db.transaction(async (tx) => {
    usersData.forEach(async (user) => {
      await tx.insert(scripts).values(scriptsDataForUser(user.id))
    })
  })
}
