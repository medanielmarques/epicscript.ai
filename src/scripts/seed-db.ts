import { seedScripts } from "@/server/db/seeds/seed-scripts"
import { seedSubscriptions } from "@/server/db/seeds/seed-subscriptions"
import { seedUsers } from "@/server/db/seeds/seed-users"

async function seedDB() {
  try {
    console.log("🌱 Starting database seed...")
    await seedSubscriptions()
    await seedUsers()
    await seedScripts()
    console.log("✅ Database seeded successfully!")
    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  }
}

seedDB()
